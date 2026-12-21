import {Component, Property} from '@wonderlandengine/api';
import {vec3} from 'gl-matrix';
import {ClubGrabbable} from './club-grabbable.js';
import {BallSpawner} from './ball-spawner.js';

export class TeleportMenu extends Component {
    static TypeName = 'teleport-menu';

    static Properties = {
        playerRoot: Property.object(),
        head: Property.object(),
        destinationX: Property.float(0),
        destinationY: Property.float(0),
        destinationZ: Property.float(0),
    };

    start() {
        this._target = this.object.getComponent('cursor-target');

        if (!this._target) {
            console.warn('Falta Cursor Target en el botón');
            return;
        }

        this._onClick = () => this.teleport();
        this._target.onClick.add(this._onClick);
    }

    onDestroy() {
        if (this._target && this._onClick) {
            this._target.onClick.remove(this._onClick);
        }
    }

    teleport() {
        if (!this.playerRoot) return;

        // 1. Soltar y devolver todos los palos/objetos agarrables a su posición original
        for (const club of ClubGrabbable.instances) {
            club.resetToOrigin();
        }

        // 2. Soltar y quitar la bola de la mano (si hay una activa)
        if (BallSpawner.instance) {
            BallSpawner.instance.clearBall();
        }

        const target = vec3.fromValues(
            this.destinationX,
            this.destinationY,
            this.destinationZ
        );

        // Compensar la posición de la cabeza en VR
        if (this.head) {
            const rootPos = vec3.create();
            const headPos = vec3.create();

            this.playerRoot.getPositionWorld(rootPos);
            this.head.getPositionWorld(headPos);

            target[0] -= headPos[0] - rootPos[0];
            target[2] -= headPos[2] - rootPos[2];
        }

        // 3. Obtener PlayerController y PhysX (si existen en playerRoot)
        const controller = this.playerRoot.getComponent('player-controller');
        const physx = this.playerRoot.getComponent('physx');

        // 4. Desactivarlos temporalmente para que no sobrescriban la nueva posición
        if (controller) controller.active = false;
        if (physx) {
            if (!physx.kinematic) {
                physx.linearVelocity = [0, 0, 0];
                physx.angularVelocity = [0, 0, 0];
            }
            physx.active = false;
        }

        // 5. Mover el objeto raíz del jugador
        this.playerRoot.setPositionWorld(target);

        // 6. Reactivarlos para que tomen la nueva posición del mundo
        if (physx) physx.active = true;
        if (controller) controller.active = true;
    }
}
