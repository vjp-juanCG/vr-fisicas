import {Component, Property} from '@wonderlandengine/api';
import {vec3} from 'gl-matrix';

const LOG = '[player-jump-gravity]';
const DOWN = vec3.fromValues(0, -1, 0);

/**
 * Añade salto y gravedad continua al jugador (soluciona poder caminar por el aire
 * en bordes/precipicios cuando PlayerController está activo).
 *
 * Colocar en el mismo objeto raíz que tiene `player-controller` y `physx`.
 *
 * Controles:
 * - Escritorio: Barra espaciadora (Space).
 * - VR: Botón A (mando derecho) / X (mando izquierdo) por defecto (índice 4).
 */
export class PlayerJumpGravity extends Component {
    static TypeName = 'player-jump-gravity';

    static Properties = {
        /** Altura del salto en metros/segundo de impulso vertical inicial. */
        jumpVelocity: Property.float(5.0),
        /** Gravedad aplicada (m/s²). */
        gravity: Property.float(9.81),
        /** Distancia máxima hacia abajo (m) desde el origen del jugador para detectar suelo. */
        groundCheckDistance: Property.float(0.25),
        /** Altura extra (m) sobre el origen desde la que sale el rayo hacia abajo. */
        rayOriginOffsetY: Property.float(0.15),
        /** Índice del botón de salto en el gamepad xr-standard: 4 = A/X, 5 = B/Y. */
        vrButtonIndex: Property.int(4),
        /** Permitir saltar solo cuando está en el suelo. */
        requireGrounded: Property.bool(true),
    };

    init() {
        this._vy = 0;
        this._grounded = false;
        this._wasJumpBtn = false;
        this._wantJump = false;

        this._pos = vec3.create();
        this._origin = vec3.create();
        this._nextPos = vec3.create();

        this._onKeyDown = (e) => {
            if (e.repeat) return;
            if (e.code === 'Space') {
                this._wantJump = true;
            }
        };
    }

    onActivate() {
        window.addEventListener('keydown', this._onKeyDown);
    }

    onDeactivate() {
        window.removeEventListener('keydown', this._onKeyDown);
    }

    /** Llamable desde otros scripts si se necesita frenar la caída al teletransportarse. */
    resetVerticalVelocity() {
        this._vy = 0;
        this._wantJump = false;
    }

    _session() {
        return this.engine.xr?.session ?? this.engine.xrSession ?? null;
    }

    _checkVRJump() {
        const session = this._session();
        if (!session) return false;

        let pressed = false;
        for (const input of session.inputSources) {
            const buttons = input.gamepad?.buttons;
            if (buttons?.[this.vrButtonIndex]?.pressed) {
                pressed = true;
                break;
            }
        }

        const justPressed = pressed && !this._wasJumpBtn;
        this._wasJumpBtn = pressed;
        return justPressed;
    }

    _checkGrounded() {
        this.object.getPositionWorld(this._pos);
        vec3.set(
            this._origin,
            this._pos[0],
            this._pos[1] + this.rayOriginOffsetY,
            this._pos[2]
        );

        const physx = this.engine.physics;
        if (!physx || typeof physx.rayCast !== 'function') {
            return {grounded: true, groundY: this._pos[1]};
        }

        const maxDist = this.rayOriginOffsetY + this.groundCheckDistance;
        const hit = physx.rayCast(this._origin, DOWN, 0xFFFFFFFF, maxDist);

        if (hit && hit.hitCount > 0) {
            const hitDist = hit.distances[0];
            // Ignorar si el rayo golpea el propio colisionador del jugador a distancia ~0
            if (hitDist > 0.01) {
                const groundY = this._origin[1] - hitDist;
                return {grounded: true, groundY};
            }
        }

        return {grounded: false, groundY: null};
    }

    update(dt) {
        if (dt <= 0) return;

        // 1. Detectar solicitud de salto (teclado o VR)
        if (this._checkVRJump()) {
            this._wantJump = true;
        }

        const physx = this.object.getComponent('physx');
        const hasDynamicPhysx = physx && !physx.kinematic && physx.active;

        // 2. Comprobar si el jugador está en el suelo
        const {grounded, groundY} = this._checkGrounded();
        this._grounded = grounded;

        // 3. Ejecutar salto si corresponde
        if (this._wantJump) {
            this._wantJump = false;
            if (!this.requireGrounded || this._grounded) {
                if (hasDynamicPhysx) {
                    const vel = [0, 0, 0];
                    physx.getLinearVelocity(vel);
                    physx.linearVelocity = [vel[0], this.jumpVelocity, vel[2]];
                } else {
                    this._vy = this.jumpVelocity;
                }
                this._grounded = false;
            }
        }

        // 4. Si tiene PhysX dinámico, asegurar que no se quede flotando al moverse
        if (hasDynamicPhysx) {
            if (!this._grounded) {
                const vel = [0, 0, 0];
                physx.getLinearVelocity(vel);
                // Si el PlayerController está planchando Y a 0 mientras está en el aire, forzar caída
                if (Math.abs(vel[1]) < 0.001) {
                    this._vy -= this.gravity * dt;
                    physx.linearVelocity = [vel[0], this._vy, vel[2]];
                } else {
                    this._vy = vel[1];
                }
            } else {
                this._vy = 0;
            }
            return;
        }

        // 5. Si no tiene PhysX dinámico (kinematic o solo transform), aplicar gravedad directa en Y
        if (!this._grounded) {
            this._vy -= this.gravity * dt;
        } else if (this._vy < 0) {
            this._vy = 0;
        }

        if (this._vy !== 0) {
            this.object.getPositionWorld(this._pos);
            let newY = this._pos[1] + this._vy * dt;

            // Evitar atravesar el suelo al caer
            if (groundY !== null && newY < groundY && this._vy < 0) {
                newY = groundY;
                this._vy = 0;
            }

            vec3.set(this._nextPos, this._pos[0], newY, this._pos[2]);
            this.object.setPositionWorld(this._nextPos);
        }
    }
}