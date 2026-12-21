import {Component, Property, TextComponent} from '@wonderlandengine/api';
import {quat, vec3} from 'gl-matrix';
import {BallSpawner} from './ball-spawner.js';
import {ClubGrabbable} from './club-grabbable.js';
import {HudCanvas} from './hud-canvas.js';

const LOG = '[golf-hole]';
const UP = vec3.fromValues(0, 1, 0);
const FORWARD = vec3.fromValues(0, 0, -1);

export class GolfHole extends Component {
    static TypeName = 'golf-hole';

    static Properties = {
        holeRadius: Property.float(0.054),
        assistCapture: Property.bool(false),
        assistSpeed: Property.float(1.0),
        par: Property.int(0),
        scoreText: Property.object(),
        head: Property.object(),

        // Objeto raíz del jugador
        playerRoot: Property.object(),

        // Destino del teletransporte
        teleportTarget: Property.object(),

        // Ajustes del cartel frente a la cámara
        hudDistance: Property.float(1.5),
        hudOffsetY: Property.float(-0.05),
        displayDuration: Property.float(4.0),
        followCamera: Property.bool(true),
    };

    init() {
        this._ball = null;
        this._scored = false;
        this._hudTimer = 0;

        this._bp = vec3.create();
        this._hp = vec3.create();
        this._tp = vec3.create();
        this._hd = vec3.create();
        this._fwd = vec3.create();
        this._vb = vec3.create();
        this._hq = quat.create();
        this._tq = quat.create();
    }

    start() {
        if (this.scoreText) {
            this.scoreText.active = false;
        }
    }

    update(dt) {
        if (this._hudTimer > 0) {
            this._hudTimer -= dt;
            if (this._hudTimer <= 0) {
                this._hideText();
            } else if (this.followCamera) {
                this._placeTextInFrontOfCamera();
            }
        }

        const sp = BallSpawner.instance;
        if (!sp) return;

        const ball = sp.ball;

        // Detectar una bola nueva
        if (ball !== this._ball) {
            this._ball = ball;
            this._scored = false;
            if (this._hudTimer <= 0) this._hideText();
        }

        if (!ball) return;

        // Si el jugador coge la bola, reiniciar
        if (sp.isHeld) {
            if (this._scored) {
                this._scored = false;
            }
            return;
        }

        if (this._scored) return;

        ball.getPositionWorld(this._bp);
        this.object.getPositionWorld(this._hp);

        const dx = this._bp[0] - this._hp[0];
        const dz = this._bp[2] - this._hp[2];
        const dy = this._bp[1] - this._hp[1];

        // Comprobar si la bola está dentro del radio
        if (Math.hypot(dx, dz) >= this.holeRadius) {
            return;
        }

        const r = sp.radius;

        // Bola completamente dentro del agujero
        const sunk = dy + r < 0 && dy > -1;

        let assisted = false;

        // Detección asistida
        if (
            !sunk &&
            this.assistCapture &&
            dy < r * 1.5 &&
            sp.body
        ) {
            sp.body.getLinearVelocity(this._vb);
            assisted = vec3.length(this._vb) < this.assistSpeed;
        }

        if (!sunk && !assisted) return;

        // Hoyo completado
        this._scored = true;
        const strokes = sp.strokes;

        if (assisted) {
            this._hideBall(sp, r);
        }

        // 1. Teletransportar primero al jugador (resetea palo y bola)
        this._teleportPlayer();

        // 2. Mostrar el resultado en el HUD
        this._showResult(strokes);
    }

    // TELETRANSPORTE
    _teleportPlayer() {
        if (!this.playerRoot || !this.teleportTarget) {
            console.warn(LOG, 'Asigna playerRoot y teleportTarget en el Inspector.');
            return;
        }

        // Soltar y devolver todos los palos/objetos agarrables a su posición original
        for (const club of ClubGrabbable.instances) {
            club.resetToOrigin();
        }

        // Soltar y quitar la bola de la mano (si hay una activa)
        if (BallSpawner.instance) {
            BallSpawner.instance.clearBall();
        }

        const destination = vec3.create();
        this.teleportTarget.getPositionWorld(destination);

        // Compensar desplazamiento de la cabeza en VR
        if (this.head) {
            const rootPos = vec3.create();
            const headPos = vec3.create();

            this.playerRoot.getPositionWorld(rootPos);
            this.head.getPositionWorld(headPos);

            destination[0] -= headPos[0] - rootPos[0];
            destination[2] -= headPos[2] - rootPos[2];
        }

        // Obtener PlayerController y PhysX (si existen en playerRoot)
        const controller = this.playerRoot.getComponent('player-controller');
        const physx = this.playerRoot.getComponent('physx');

        // Desactivarlos temporalmente para que no sobrescriban la nueva posición
        if (controller) controller.active = false;
        if (physx) {
            if (!physx.kinematic) {
                physx.linearVelocity = [0, 0, 0];
                physx.angularVelocity = [0, 0, 0];
            }
            physx.active = false;
        }

        // Mover el objeto raíz del jugador
        this.playerRoot.setPositionWorld(destination);

        // Reactivarlos para que tomen la nueva posición del mundo
        if (physx) physx.active = true;
        if (controller) controller.active = true;

        console.log(LOG, 'Jugador teletransportado correctamente.');
    }

    // ESCONDER BOLA AL ENTRAR EN EL HOYO
    _hideBall(sp, r) {
        const body = sp.body;

        if (body) {
            body.linearVelocity = [0, 0, 0];
            body.angularVelocity = [0, 0, 0];
            body.kinematic = true;
        }

        vec3.set(
            this._tp,
            this._hp[0],
            this._hp[1] - r - 0.01,
            this._hp[2]
        );

        sp.ball.setPositionWorld(this._tp);
    }

    // COLOCAR TEXTO DELANTE DE LA CÁMARA (respaldo si no hay HudCanvas)
    _placeTextInFrontOfCamera() {
        const t = this.scoreText;
        if (!t || !this.head) return;

        this.head.getPositionWorld(this._hd);
        this.head.getRotationWorld(this._hq);

        vec3.transformQuat(this._fwd, FORWARD, this._hq);
        this._fwd[1] = 0;
        if (vec3.length(this._fwd) > 0.001) {
            vec3.normalize(this._fwd, this._fwd);
        } else {
            vec3.set(this._fwd, 0, 0, -1);
        }

        vec3.scaleAndAdd(this._tp, this._hd, this._fwd, this.hudDistance);
        this._tp[1] = this._hd[1] + this.hudOffsetY;
        t.setPositionWorld(this._tp);

        const angle = Math.atan2(
            this._hd[0] - this._tp[0],
            this._hd[2] - this._tp[2]
        );
        quat.setAxisAngle(this._tq, UP, angle);
        t.setRotationWorld(this._tq);
    }

    // MOSTRAR RESULTADO
    _showResult(strokes) {
        const lines = [];

        if (strokes === 1) {
            lines.push('¡Hoyo en uno!');
        } else {
            lines.push('¡Hoyo!');
        }

        lines.push(strokes === 1 ? '1 golpe' : `${strokes} golpes`);

        if (this.par > 0 && strokes > 0) {
            const diff = strokes - this.par;
            const rel =
                diff === 0
                    ? 'en el par'
                    : diff < 0
                        ? `${-diff} bajo par`
                        : `${diff} sobre par`;
            lines.push(`Par ${this.par}: ${rel}`);
        }

        console.log(LOG, lines.join(' | '));

        // Enviar al HUD (funciona en escritorio con HTML y en VR con Canvas 3D)
        if (HudCanvas.instance) {
            HudCanvas.instance.showHoleResult(lines, strokes, this.displayDuration);
            return;
        }

        // Respaldo con TextComponent si no hay HudCanvas
        const t = this.scoreText;
        if (!t) return;

        t.active = true;
        this._hudTimer = this.displayDuration;
        this._placeTextInFrontOfCamera();

        const text = t.getComponent(TextComponent);
        if (text) {
            text.text = lines.join('\n');
        }
    }

    // OCULTAR TEXTO
    _hideText() {
        this._hudTimer = 0;
        if (this.scoreText) {
            this.scoreText.active = false;
        }
    }
}