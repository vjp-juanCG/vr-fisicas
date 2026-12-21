import {Component, Property} from '@wonderlandengine/api';
import {quat, vec3} from 'gl-matrix';

const LOG = '[club-grabbable]';
const SIDES = ['left', 'right'];
/**
 * Eje del palo en el espacio local de "GolfClub": el mango y la cabeza están sobre Y
 * (mango arriba, cabeza hacia -Y). Si en tu escena el palo apareciera tumbado, cambia esto.
 */
const SHAFT = vec3.fromValues(0, 1, 0);
const IDENTITY = quat.create();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/**
 * Permite agarrar el palo de golf con una o con las dos manos.
 *
 * Se pone en el objeto raíz "GolfClub" (el que sale del .glb).
 * - grip:      el hijo "Grip" del .glb (centro del mango)
 * - leftHand / rightHand: los objetos de los mandos (los que llevan el componente "input")
 *
 * Una mano: el palo se agarra por el punto del mango más cercano a la mano y conserva la
 * orientación que tenía, sin saltos de giro.
 * Dos manos: el palo se orienta apuntando de una mano a la otra (la mano de abajo manda
 * sobre la posición, el giro sobre el eje lo reparten las dos) y se puede soltar una mano
 * sin que el palo dé un tirón.
 *
 * En VR: gatillo o botón lateral (squeeze) cerca del mango; se suelta al dejar de apretar.
 * Sin visor (escritorio): tecla G = mano derecha, tecla H = mano izquierda (agarra/suelta).
 */
export class ClubGrabbable extends Component {
    static TypeName = 'club-grabbable';
    /** Todas las instancias activas en la escena (para poder resetearlas al teletransportarse). */
    static instances = [];

    static Properties = {
        grip: Property.object(),
        leftHand: Property.object(),
        rightHand: Property.object(),
        /** Distancia máxima (m) entre la mano y el mango (medida hasta el eje del palo). */
        grabRadius: Property.float(0.2),
        /** Longitud (m) de la zona del mango por la que se puede agarrar, centrada en Grip. */
        handleLength: Property.float(0.35),
        /** true: al agarrar, la mano se coloca justo sobre el eje del mango. */
        snapToShaft: Property.bool(true),
        /** Escribe en la consola qué pasa (sesión VR, distancia al mango, avisos). */
        debug: Property.bool(true),
    };

    init() {
        ClubGrabbable.instances.push(this);

        this._holds = {left: null, right: null}; // {hand, kb, o, relRot}
        this._wasPressed = {left: false, right: false};
        this._session = null;
        /** Sube cada vez que el palo salta de golpe (al agarrarlo o resetearlo); lo lee club-hitter. */
        this.teleports = 0;

        this._initPos = vec3.create();
        this._initRot = quat.create();

        this._cp = vec3.create();
        this._cq = quat.create();
        this._cqInv = quat.create();
        this._hp = vec3.create();
        this._hq = quat.create();
        this._tv = vec3.create();
        this._tq = quat.create();
        this._cl = vec3.create();
        this._cur = vec3.create();
        this._pos = vec3.create();
        this._qOut = quat.create();
        this._hpos = [vec3.create(), vec3.create()];
        this._qs = [quat.create(), quat.create()];
        this._active = [null, null];
        this._probe = {hand: null, o: vec3.create(), relRot: quat.create()};

        this._onKey = (e) => {
            if (e.repeat || this._xrSession()) return;
            const side = e.code === 'KeyG' ? 'right' : e.code === 'KeyH' ? 'left' : null;
            if (!side) return;
            if (this._holds[side]) {
                this._release(side);
            } else {
                const hand = side === 'left' ? this.leftHand : this.rightHand;
                if (hand) this._grab(side, hand, true);
            }
        };
    }

    start() {
        // Guardar posición y rotación originales para poder devolver el palo al teletransportarse
        this.object.getPositionWorld(this._initPos);
        this.object.getRotationWorld(this._initRot);

        if (!this.leftHand || !this.rightHand) {
            console.warn(LOG, 'leftHand/rightHand sin asignar: solo funcionará la mano asignada.');
        }
        if (!this.grip) {
            console.warn(LOG, 'grip sin asignar: se usa el origen del palo como centro del mango.');
        }
    }

    onActivate() {
        window.addEventListener('keydown', this._onKey);
    }

    onDeactivate() {
        window.removeEventListener('keydown', this._onKey);
    }

    onDestroy() {
        const idx = ClubGrabbable.instances.indexOf(this);
        if (idx !== -1) ClubGrabbable.instances.splice(idx, 1);
    }

    /** Suelta el palo de las manos y lo devuelve a su posición/rotación inicial. */
    resetToOrigin() {
        this._holds.left = null;
        this._holds.right = null;
        this._wasPressed.left = false;
        this._wasPressed.right = false;
        this.teleports++;
        this.object.setPositionWorld(this._initPos);
        this.object.setRotationWorld(this._initRot);
    }

    _xrSession() {
        return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }

    update() {
        const session = this._xrSession();

        if (session !== this._session) {
            this._session = session;
            if (this.debug) {
                console.log(
                    LOG,
                    session
                        ? 'sesión VR activa; mandos: ' +
                              Array.from(session.inputSources)
                                  .map((i) => i.handedness)
                                  .join(', ')
                        : 'sin sesión VR: el agarre con mandos solo funciona dentro de VR (G/H en escritorio).'
                );
            }
        }

        if (session) {
            // Los agarres hechos con teclado no tienen sentido dentro de VR.
            for (const side of SIDES) if (this._holds[side]?.kb) this._release(side);

            const present = {left: false, right: false};
            for (const input of session.inputSources) {
                const side = input.handedness;
                if (side !== 'left' && side !== 'right') continue;
                present[side] = true;
                const hand = side === 'left' ? this.leftHand : this.rightHand;
                if (!hand) continue;

                const buttons = input.gamepad?.buttons;
                const pressed = !!(buttons?.[0]?.pressed || buttons?.[1]?.pressed);

                if (!this._holds[side]) {
                    if (pressed) this._tryGrab(side, hand, input, !this._wasPressed[side]);
                } else if (!pressed) {
                    this._release(side);
                }
                this._wasPressed[side] = pressed;
            }
            for (const side of SIDES) {
                if (present[side]) continue;
                this._wasPressed[side] = false;
                if (this._holds[side]) this._release(side);
            }
        } else {
            // Fuera de VR solo se mantienen los agarres hechos con el teclado.
            for (const side of SIDES) {
                if (this._holds[side] && !this._holds[side].kb) this._release(side);
            }
        }

        this._follow();
    }

    /** Posición (a lo largo del eje) del centro del mango, en el espacio local del palo. */
    _handleCenter() {
        const g = this.grip ?? this.object;
        g.getPositionWorld(this._tv);
        this.object.getPositionWorld(this._cp);
        this.object.getRotationWorld(this._cq);
        vec3.sub(this._tv, this._tv, this._cp);
        quat.invert(this._tq, this._cq);
        vec3.transformQuat(this._tv, this._tv, this._tq);
        return vec3.dot(this._tv, SHAFT);
    }

    /** Punto del mango (eje del palo, limitado a handleLength) más cercano a `o`. */
    _closestOnHandle(o, out) {
        const s0 = this._handleCenter();
        const h = this.handleLength / 2;
        const s = clamp(vec3.dot(o, SHAFT), s0 - h, s0 + h);
        return vec3.scale(out, SHAFT, s);
    }

    /**
     * Guarda cómo está la mano respecto al palo ahora mismo:
     * - o: posición de la mano en el sistema del palo (rotación sí, escala no: en metros)
     * - relRot: rotación de la mano en el sistema del palo
     */
    _computeRel(hold) {
        this.object.getPositionWorld(this._cp);
        this.object.getRotationWorld(this._cq);
        hold.hand.getPositionWorld(this._hp);
        hold.hand.getRotationWorld(this._hq);
        quat.invert(this._cqInv, this._cq);
        vec3.sub(hold.o, this._hp, this._cp);
        vec3.transformQuat(hold.o, hold.o, this._cqInv);
        quat.multiply(hold.relRot, this._cqInv, this._hq);
    }

    /** Recalcula el agarre de las manos que ya sujetan, respecto al palo tal como está ahora. */
    _rebaseAll() {
        for (const side of SIDES) {
            const hold = this._holds[side];
            if (hold) this._computeRel(hold);
        }
    }

    _tryGrab(side, hand, input, verbose) {
        this._follow();
        this._probe.hand = hand;
        this._computeRel(this._probe);
        this._closestOnHandle(this._probe.o, this._cl);
        const dist = vec3.distance(this._probe.o, this._cl);
        if (dist > this.grabRadius) {
            if (verbose && this.debug) {
                console.log(
                    LOG,
                    `mano ${side} a ${dist.toFixed(2)} m del mango (máx. ${this.grabRadius} m): demasiado lejos`
                );
            }
            return;
        }
        this._grab(side, hand, false);
        input?.gamepad?.hapticActuators?.[0]?.pulse?.(0.6, 60);
    }

    _grab(side, hand, kb) {
        this._follow(); // el palo al día con las manos que ya lo sujetan
        const hold = {hand, kb, o: vec3.create(), relRot: quat.create()};
        this._computeRel(hold);
        this._rebaseAll();
        if (this.snapToShaft || kb) {
            this._closestOnHandle(hold.o, this._cl);
            vec3.copy(hold.o, this._cl);
        }
        this._holds[side] = hold;
        this.teleports++;
        if (this.debug) {
            const n = SIDES.filter((s) => this._holds[s]).length;
            console.log(LOG, `agarrado con mano ${side} (${n} mano${n > 1 ? 's' : ''})`);
        }
    }

    _release(side) {
        if (!this._holds[side]) return;
        this._follow();
        this._holds[side] = null;
        this._rebaseAll(); // la mano que queda no provoca ningún tirón
        if (this.debug) console.log(LOG, `soltado con mano ${side}`);
    }

    _follow() {
        let n = 0;
        for (const side of SIDES) {
            const h = this._holds[side];
            if (!h) continue;
            h.hand.getPositionWorld(this._hpos[n]);
            h.hand.getRotationWorld(this._hq);
            // rotación del palo según esta mano = mano * inversa(relRot)
            quat.invert(this._tq, h.relRot);
            quat.multiply(this._qs[n], this._hq, this._tq);
            this._active[n] = h;
            n++;
        }
        if (n === 0) return;

        const q = this._qOut;
        if (n === 1) {
            quat.copy(q, this._qs[0]);
        } else {
            // Base: la media de lo que dicen las dos manos (reparte el giro sobre el eje).
            quat.slerp(q, this._qs[0], this._qs[1], 0.5);

            // Corrección: el palo debe apuntar de una mano a la otra. Si las manos están
            // muy juntas esa dirección es ruidosa, así que se aplica con menos peso.
            const [a, b] = this._active;
            const ds = vec3.dot(b.o, SHAFT) - vec3.dot(a.o, SHAFT);
            const w = clamp((Math.abs(ds) - 0.06) / 0.12, 0, 1);
            vec3.sub(this._tv, this._hpos[1], this._hpos[0]);
            const len = vec3.length(this._tv);
            if (w > 0 && len > 0.02) {
                vec3.scale(this._tv, this._tv, (ds < 0 ? -1 : 1) / len);
                vec3.transformQuat(this._cur, SHAFT, q);
                quat.rotationTo(this._tq, this._cur, this._tv);
                quat.slerp(this._tq, IDENTITY, this._tq, w);
                quat.multiply(q, this._tq, q);
            }
        }
        quat.normalize(q, q);

        // Posición: cada mano dice dónde debería estar el palo; se promedian.
        vec3.set(this._pos, 0, 0, 0);
        for (let i = 0; i < n; i++) {
            vec3.transformQuat(this._tv, this._active[i].o, q);
            vec3.sub(this._tv, this._hpos[i], this._tv);
            vec3.add(this._pos, this._pos, this._tv);
        }
        vec3.scale(this._pos, this._pos, 1 / n);

        this.object.setPositionWorld(this._pos);
        this.object.setRotationWorld(q);
    }
}
