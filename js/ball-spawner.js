import {Component, MeshComponent, PhysXComponent, Shape, Property} from '@wonderlandengine/api';
import {vec3} from 'gl-matrix';

const LOG = '[ball-spawner]';

/**
 * Al pulsar B aparece una bola de golf agarrada en la mano del jugador.
 *
 * - Aparecer: botón B del mando derecho (en el izquierdo es el botón Y), la bola aparece
 *   en la mano que pulsó. Pulsar B otra vez quita la bola anterior y crea una nueva.
 * - Soltar: aprieta gatillo o botón lateral (squeeze) y ábrelo. La bola sale con la
 *   velocidad que llevaba la mano.
 * - Volver a agarrar: aprieta gatillo/squeeze con la mano cerca de la bola.
 *
 * En escritorio (sin visor): B crea la bola en `rightHand`; V la suelta / la vuelve a coger.
 *
 * La bola es un cuerpo PhysX (esfera dinámica): rebota y rueda contra cualquier objeto de la
 * escena que tenga un componente PhysX (suelo, paredes...). Mientras la sujeta la mano es
 * cinemática. Requiere PhysX activado en Project Settings > Runtime.
 * El golpe con el palo lo gestiona el componente `club-hitter`.
 */
export class BallSpawner extends Component {
    static TypeName = 'ball-spawner';
    /** El ball-spawner activo de la escena; club-hitter lo usa para encontrar la bola. */
    static instance = null;
    static Properties = {
        leftHand: Property.object(),
        rightHand: Property.object(),
        ballMesh: Property.mesh(),
        ballMaterial: Property.material(),
        ballScale: Property.float(0.0214),
        /** Índice del botón en el gamepad xr-standard: 4 = A/X, 5 = B/Y. */
        buttonIndex: Property.int(5),
        pickRadius: Property.float(0.15),
        mass: Property.float(0.0459),
        bounciness: Property.float(0.5),
        staticFriction: Property.float(0.6),
        dynamicFriction: Property.float(0.4),
        linearDamping: Property.float(0.4),
        angularDamping: Property.float(1.5),
        maxThrowSpeed: Property.float(8),
        outOfBoundsY: Property.float(-10),
        strokeCooldown: Property.float(0.6),
        minStrokeSpeed: Property.float(0.25),
    };

    init() {
        BallSpawner.instance = this;
        this._ball = null;
        this._body = null;
        this._holdSide = null; // 'left' | 'right' | null
        this._kb = false; // la sujeta el teclado (escritorio)
        this._gripSeen = false; // ya se apretó el agarre desde que apareció
        this._wasB = {left: false, right: false};
        this._wasGrip = {left: false, right: false};
        this._pos = vec3.create();
        this._tmp = vec3.create();
        this._vel = vec3.create();
        this._prev = vec3.create();
        this._inst = vec3.create();
        this._lastShot = vec3.create();
        this._hasPrev = false;
        this._strokes = 0;
        this._time = 0;
        this._lastStroke = -Infinity;

        this._onKey = (e) => {
            if (e.repeat || this._session()) return;
            if (e.code === 'KeyB') {
                if (this.rightHand) this._spawn('right', this.rightHand, true);
            } else if (e.code === 'KeyV' && this._ball) {
                if (this._holdSide) this._release();
                else if (this.rightHand && this._near(this.rightHand)) {
                    this._attach('right', true, true);
                }
            }
        };
    }

    start() {
        if (!this.ballMesh || !this.ballMaterial) {
            console.warn(LOG, 'ballMesh/ballMaterial sin asignar: la bola no se verá.');
        }
    }

    onActivate() {
        window.addEventListener('keydown', this._onKey);
    }

    onDeactivate() {
        window.removeEventListener('keydown', this._onKey);
    }

    onDestroy() {
        if (BallSpawner.instance === this) BallSpawner.instance = null;
    }

    // --- API para club-hitter y teletransporte ----------------------------------------

    get ball() {
        return this._ball;
    }
    get body() {
        return this._body;
    }
    get radius() {
        return this.ballScale;
    }
    get isHeld() {
        return this._holdSide !== null;
    }
    /** Golpes dados a la bola actual. */
    get strokes() {
        return this._strokes;
    }
    /**
     * Lo llama club-hitter en cada contacto palo-bola. Devuelve true si cuenta como golpe nuevo
     * (lleva velocidad suficiente y ha pasado el periodo de espera del golpe anterior).
     */
    registerStroke(ballSpeed) {
        if (ballSpeed < this.minStrokeSpeed) return false;
        if (this._time - this._lastStroke < this.strokeCooldown) return false;
        this._lastStroke = this._time;
        this._strokes++;
        return true;
    }
    /** Recuerda dónde está la bola ahora: es adonde vuelve si se sale del mundo. */
    markShot() {
        if (this._ball) this._ball.getPositionWorld(this._lastShot);
    }
    /** Suelta y elimina la bola actual (útil al cambiar de hoyo o teletransportarse). */
    clearBall() {
        this._holdSide = null;
        this._kb = false;
        this._gripSeen = false;
        this._hasPrev = false;
        if (this._ball) {
            this._ball.destroy();
            this._ball = null;
            this._body = null;
        }
        this._strokes = 0;
        this._lastStroke = -Infinity;
    }

    // ---------------------------------------------------------------------------------

    _session() {
        return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }

    _handObj(side) {
        return side === 'left' ? this.leftHand : this.rightHand;
    }

    update(dt) {
        this._time += dt;
        const session = this._session();

        if (session) {
            if (this._kb) this._release(); // un agarre de teclado no vale dentro de VR

            const present = {left: false, right: false};
            for (const input of session.inputSources) {
                const side = input.handedness;
                if (side !== 'left' && side !== 'right') continue;
                const hand = this._handObj(side);
                if (!hand) continue;
                present[side] = true;

                const buttons = input.gamepad?.buttons;

                // B / Y: crear bola agarrada
                const b = !!buttons?.[this.buttonIndex]?.pressed;
                if (b && !this._wasB[side]) {
                    this._spawn(side, hand, false);
                    input.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 40);
                }
                this._wasB[side] = b;

                // gatillo / squeeze: soltar o recoger
                const grip = !!(buttons?.[0]?.pressed || buttons?.[1]?.pressed);
                if (this._ball) {
                    if (this._holdSide === side) {
                        if (grip) this._gripSeen = true;
                        else if (this._gripSeen) this._release();
                    } else if (this._holdSide === null && grip && !this._wasGrip[side]) {
                        if (this._near(hand)) {
                            this._attach(side, true, false);
                            input.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 40);
                        }
                    }
                }
                this._wasGrip[side] = grip;
            }
            // si el mando que la sujeta desaparece, se suelta
            if (this._holdSide && !this._kb && !present[this._holdSide]) this._release();
        }

        if (!this._ball) return;

        if (this._holdSide) this._followHand(dt);
        else this._checkBounds();
    }

    _near(hand) {
        hand.getPositionWorld(this._tmp);
        this._ball.getPositionWorld(this._pos);
        return vec3.distance(this._tmp, this._pos) <= this.pickRadius;
    }

    _spawn(side, hand, kb) {
        if (this._ball) this._ball.destroy();
        this._ball = null;
        this._body = null;

        // El objeto raíz NO lleva escala: la escala va en un hijo con la malla. Así el collider
        // PhysX (radio = ballScale) no depende de cómo trate el motor la escala del objeto.
        const r = this.ballScale;
        const ball = this.engine.scene.addObject();
        hand.getPositionWorld(this._pos);
        ball.setPositionWorld(this._pos);

        const visual = this.engine.scene.addObject(ball);
        visual.setScalingLocal([r, r, r]);
        visual.addComponent(MeshComponent, {
            mesh: this.ballMesh,
            material: this.ballMaterial,
        });

        try {
            this._body = ball.addComponent(PhysXComponent, {
                shape: Shape.Sphere,
                extents: [r, r, r],
                kinematic: true, // en la mano; pasa a dinámica al soltarla
                mass: this.mass,
                bounciness: this.bounciness,
                staticFriction: this.staticFriction,
                dynamicFriction: this.dynamicFriction,
                linearDamping: this.linearDamping,
                angularDamping: this.angularDamping,
            });
        } catch (err) {
            console.error(
                LOG,
                'No se pudo crear el cuerpo PhysX. ¿Está activado en Project Settings > Runtime?',
                err
            );
        }

        this._ball = ball;
        this._strokes = 0;
        this._lastStroke = -Infinity;
        vec3.copy(this._lastShot, this._pos);
        this._attach(side, false, kb);
    }

    _attach(side, gripSeen, kb) {
        const body = this._body;
        if (body && !body.kinematic) {
            // primero se anula la velocidad (en un cuerpo cinemático PhysX no lo admite)
            body.linearVelocity = [0, 0, 0];
            body.angularVelocity = [0, 0, 0];
            body.kinematic = true;
        }
        this._holdSide = side;
        this._kb = kb;
        this._gripSeen = gripSeen || kb; // recién creada: se suelta tras apretar y abrir
        this._hasPrev = false;
        vec3.set(this._vel, 0, 0, 0);
    }

    _followHand(dt) {
        const hand = this._handObj(this._holdSide);
        if (!hand) return;
        hand.getPositionWorld(this._pos);
        this._ball.setPositionWorld(this._pos);

        // velocidad de la mano (suavizada) para poder lanzar la bola
        if (this._hasPrev && dt > 0) {
            vec3.sub(this._inst, this._pos, this._prev);
            vec3.scale(this._inst, this._inst, 1 / dt);
            vec3.lerp(this._vel, this._vel, this._inst, 0.4);
        }
        vec3.copy(this._prev, this._pos);
        this._hasPrev = true;
    }

    _release() {
        if (!this._holdSide) return;
        this._holdSide = null;
        this._kb = false;

        const speed = vec3.length(this._vel);
        if (speed > this.maxThrowSpeed) {
            vec3.scale(this._vel, this._vel, this.maxThrowSpeed / speed);
        }
        const body = this._body;
        if (body) {
            body.kinematic = false;
            body.linearVelocity = [this._vel[0], this._vel[1], this._vel[2]];
            body.angularVelocity = [0, 0, 0];
        }
        this.markShot();
    }

    _checkBounds() {
        this._ball.getPositionWorld(this._tmp);
        if (this._tmp[1] >= this.outOfBoundsY) return;
        if (this._body) {
            this._body.linearVelocity = [0, 0, 0];
            this._body.angularVelocity = [0, 0, 0];
        }
        this._ball.setPositionWorld(this._lastShot);
    }
}
