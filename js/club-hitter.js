import {Component, Property} from '@wonderlandengine/api';
import {quat, vec3} from 'gl-matrix';
import {BallSpawner} from './ball-spawner.js';

const LOG = '[club-hitter]';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/**
 * Golpe del palo contra la bola, con detección continua.
 *
 * PhysX de Wonderland no tiene detección continua (CCD) y una bola de 4 cm atravesaría la
 * cabeza del palo en cuanto el golpe fuera un poco rápido. Por eso aquí se "barre" el
 * movimiento de la cabeza entre un frame y el siguiente: si en algún punto del recorrido toca
 * la bola, se calcula un choque realista y se le da su velocidad al cuerpo PhysX de la bola.
 * Después PhysX hace el resto (rodar, rebotar contra paredes, frenar...).
 *
 * Se pone en el objeto raíz "GolfClub", junto a club-grabbable.
 *
 * Propiedades:
 * - ballSpawner: (opcional) el objeto que lleva el componente ball-spawner. Si se deja vacío
 *   se usa el ball-spawner que haya en la escena.
 * - headX/Y/Z: centro de la cabeza en el sistema del palo (m). Por defecto, el del .glb.
 * - halfX/Y/Z: semi-medidas de la cabeza (m). La cara del putter es perpendicular a X.
 * - headMass: masa efectiva del palo en el golpe (kg), mano incluida en parte.
 * - restitution: elasticidad del choque palo-bola (0 = pegajoso, 1 = perfecto).
 * - maxBallSpeed: velocidad máxima (m/s) que puede salir de un golpe.
 */
export class ClubHitter extends Component {
    static TypeName = 'club-hitter';
    static Properties = {
        ballSpawner: Property.object(),
        headX: Property.float(0.0),
        headY: Property.float(-0.636),
        headZ: Property.float(0.356),
        halfX: Property.float(0.021),
        halfY: Property.float(0.061),
        halfZ: Property.float(0.088),
        headMass: Property.float(0.5),
        restitution: Property.float(0.75),
        maxBallSpeed: Property.float(8),
        debug: Property.bool(false),
    };

    init() {
        this._spawner = null;
        this._grabbable = null;
        this._ballRef = null;
        this._has = false;
        this._hasB = false;
        this._tp = 0;

        this._hc = vec3.create();
        this._hh = vec3.create();
        this._p0 = vec3.create();
        this._p1 = vec3.create();
        this._q0 = quat.create();
        this._q1 = quat.create();
        this._b0 = vec3.create();
        this._b1 = vec3.create();
        this._pt = vec3.create();
        this._qt = quat.create();
        this._qi = quat.create();
        this._dq = quat.create();
        this._bt = vec3.create();
        this._l = vec3.create();
        this._d = vec3.create();
        this._n = vec3.create();
        this._c = vec3.create();
        this._vh = vec3.create();
        this._vo = vec3.create();
        this._om = vec3.create();
        this._rv = vec3.create();
        this._vb = vec3.create();
        this._np = vec3.create();
        this._h0 = vec3.create();
        this._h1 = vec3.create();
    }

    update(dt) {
        if (!this._spawner) {
            this._spawner =
                this.ballSpawner?.getComponent('ball-spawner') ?? BallSpawner.instance ?? null;
        }
        if (!this._grabbable) {
            this._grabbable = this.object.getComponent('club-grabbable');
        }
        const sp = this._spawner;

        vec3.set(this._hc, this.headX, this.headY, this.headZ);
        vec3.set(this._hh, this.halfX, this.halfY, this.halfZ);
        this.object.getPositionWorld(this._p1);
        this.object.getRotationWorld(this._q1);

        const ball = sp?.ball ?? null;
        const body = sp?.body ?? null;
        const free = !!ball && !!body && !sp.isHeld;
        if (ball !== this._ballRef) {
            this._ballRef = ball;
            this._hasB = false;
        }

        // el palo "salta" al agarrarlo: ese frame no cuenta como movimiento de la cabeza
        const tp = this._grabbable?.teleports ?? 0;
        const continuous = this._has && dt > 0 && tp === this._tp;

        if (free) {
            ball.getPositionWorld(this._b1);
            if (!this._hasB) vec3.copy(this._b0, this._b1);
            if (continuous) this._sweep(dt, sp, ball, body);
        }

        vec3.copy(this._p0, this._p1);
        quat.copy(this._q0, this._q1);
        this._tp = tp;
        this._has = true;
        if (free) {
            ball.getPositionWorld(this._b0);
            this._hasB = true;
        } else {
            this._hasB = false;
        }
    }

    _sweep(dt, sp, ball, body) {
        const r = sp.radius;
        const hx = this._hh[0];
        const hy = this._hh[1];
        const hz = this._hh[2];

        // cuánto se han movido la cabeza y la bola: define cuántos pasos de barrido
        vec3.transformQuat(this._h0, this._hc, this._q0);
        vec3.add(this._h0, this._h0, this._p0);
        vec3.transformQuat(this._h1, this._hc, this._q1);
        vec3.add(this._h1, this._h1, this._p1);
        const travel = vec3.distance(this._h0, this._h1) + vec3.distance(this._b0, this._b1);
        const stepLen = Math.max(0.004, 0.5 * Math.min(hx, hy, hz, r));
        const steps = clamp(Math.ceil(travel / stepLen), 1, 60);

        // velocidad lineal y angular del palo durante este frame
        vec3.sub(this._vo, this._p1, this._p0);
        vec3.scale(this._vo, this._vo, 1 / dt);
        quat.invert(this._qi, this._q0);
        quat.multiply(this._dq, this._q1, this._qi);
        if (this._dq[3] < 0) quat.scale(this._dq, this._dq, -1);
        const s = Math.hypot(this._dq[0], this._dq[1], this._dq[2]);
        if (s > 1e-6) {
            const w = (2 * Math.atan2(s, this._dq[3])) / dt;
            vec3.set(this._om, (this._dq[0] / s) * w, (this._dq[1] / s) * w, (this._dq[2] / s) * w);
        } else {
            vec3.set(this._om, 0, 0, 0);
        }

        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            vec3.lerp(this._pt, this._p0, this._p1, t);
            quat.slerp(this._qt, this._q0, this._q1, t);
            vec3.lerp(this._bt, this._b0, this._b1, t);

            // bola en el sistema de la cabeza
            vec3.sub(this._l, this._bt, this._pt);
            quat.invert(this._qi, this._qt);
            vec3.transformQuat(this._l, this._l, this._qi);
            vec3.sub(this._l, this._l, this._hc);

            const cx = clamp(this._l[0], -hx, hx);
            const cy = clamp(this._l[1], -hy, hy);
            const cz = clamp(this._l[2], -hz, hz);
            vec3.set(this._d, this._l[0] - cx, this._l[1] - cy, this._l[2] - cz);
            const dist = vec3.length(this._d);
            if (dist >= r) continue;

            // --- contacto ---
            let pen;
            if (dist > 1e-6) {
                vec3.scale(this._d, this._d, 1 / dist);
                pen = r - dist;
            } else {
                // el centro de la bola está dentro de la caja: salir por la cara más cercana
                const gx = hx - Math.abs(this._l[0]);
                const gy = hy - Math.abs(this._l[1]);
                const gz = hz - Math.abs(this._l[2]);
                vec3.set(this._d, 0, 0, 0);
                if (gx <= gy && gx <= gz) {
                    this._d[0] = Math.sign(this._l[0]) || 1;
                    pen = r + gx;
                } else if (gy <= gz) {
                    this._d[1] = Math.sign(this._l[1]) || 1;
                    pen = r + gy;
                } else {
                    this._d[2] = Math.sign(this._l[2]) || 1;
                    pen = r + gz;
                }
            }
            vec3.transformQuat(this._n, this._d, this._qt); // normal hacia la bola (mundo)

            // velocidad de la cabeza en el punto de contacto: v + w x r
            vec3.scaleAndAdd(this._c, this._bt, this._n, -r);
            vec3.sub(this._rv, this._c, this._pt);
            vec3.cross(this._vh, this._om, this._rv);
            vec3.add(this._vh, this._vh, this._vo);

            body.getLinearVelocity(this._vb);
            const vrel =
                (this._vb[0] - this._vh[0]) * this._n[0] +
                (this._vb[1] - this._vh[1]) * this._n[1] +
                (this._vb[2] - this._vh[2]) * this._n[2];

            if (vrel < 0) {
                const mb = body.mass;
                const k = ((1 + this.restitution) * this.headMass) / (this.headMass + mb);
                vec3.scaleAndAdd(this._vb, this._vb, this._n, -k * vrel);
                const speed = vec3.length(this._vb);
                if (speed > this.maxBallSpeed) {
                    vec3.scale(this._vb, this._vb, this.maxBallSpeed / speed);
                }
                body.linearVelocity = [this._vb[0], this._vb[1], this._vb[2]];

                // ¿Es un golpe nuevo o el mismo de hace un instante? Lo decide el spawner.
                // La bola aún no se ha movido: es la posición de la que vuelve si se sale.
                const counted = sp.registerStroke(vec3.length(this._vb));
                if (counted) sp.markShot();
                if (this.debug) {
                    console.log(
                        LOG,
                        `contacto: cabeza ${vec3.length(this._vh).toFixed(2)} m/s -> bola ${vec3.length(this._vb).toFixed(2)} m/s` +
                            (counted ? ` | GOLPE ${sp.strokes}` : ' | no cuenta (repetido o muy suave)')
                    );
                }
            }

            // sacar la bola de la cabeza y avanzar lo que le quedaba de frame
            vec3.scaleAndAdd(this._np, this._bt, this._n, pen + 0.0005);
            body.getLinearVelocity(this._vb);
            vec3.scaleAndAdd(this._np, this._np, this._vb, (1 - t) * dt);
            ball.setPositionWorld(this._np);
            return;
        }
    }
}
