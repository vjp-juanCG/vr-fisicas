import {Component, MeshComponent, Property} from '@wonderlandengine/api';
import {vec3} from 'gl-matrix';
import {ClubGrabbable} from './club-grabbable.js';
import {BallSpawner} from './ball-spawner.js';

/**
 * Dibuja un rayo estilo Meta / Unity saliendo de un mando de VR:
 * - Se oculta automáticamente si el mando está agarrando el palo, la bola u otro objeto.
 * - Línea recta que se acorta automáticamente si hay un objeto interactivo delante.
 * - Retícula (punto) en el extremo del rayo.
 * - Cambia al material `hoverMaterial` cuando el Cursor del mando está sobre un botón.
 *
 * Colócalo en el objeto del mando (`LeftHand` / `RightHand`), junto al componente `cursor`.
 */
export class ControllerRay extends Component {
    static TypeName = 'controller-ray';

    static Properties = {
        /** Lado del mando: 'left' o 'right' (si se deja vacío intenta deducirlo del nombre del objeto). */
        handedness: Property.string(''),
        rayMesh: Property.mesh(),
        dotMesh: Property.mesh(),
        defaultMaterial: Property.material(),
        hoverMaterial: Property.material(),
        maxLength: Property.float(5.0),
        thickness: Property.float(0.004),
        dotScale: Property.float(0.012),
        onlyInVR: Property.bool(true),
        hideWhenGrabbing: Property.bool(true),
    };

    init() {
        this._rayObj = null;
        this._rayMeshComp = null;
        this._dotObj = null;
        this._dotMeshComp = null;
        this._cursor = null;
        this._interactor = null;
        this._side = null;
        this._origin = vec3.create();
    }

    start() {
        if (!this.rayMesh || !this.defaultMaterial) {
            console.warn('[controller-ray] Asigna rayMesh y defaultMaterial en el Inspector.');
            return;
        }

        // Determinar si es el mando izquierdo o derecho
        const h = (this.handedness || '').trim().toLowerCase();
        if (h === 'left' || h === 'right') {
            this._side = h;
        } else {
            const name = (this.object.name || '').toLowerCase();
            if (name.includes('left')) this._side = 'left';
            else if (name.includes('right')) this._side = 'right';
        }

        // Hijo para el rayo (cubo/cilindro estirado hacia -Z)
        this._rayObj = this.engine.scene.addObject(this.object);
        this._rayMeshComp = this._rayObj.addComponent(MeshComponent, {
            mesh: this.rayMesh,
            material: this.defaultMaterial,
        });

        // Hijo opcional para el punto/retícula de la punta
        if (this.dotMesh) {
            this._dotObj = this.engine.scene.addObject(this.object);
            this._dotMeshComp = this._dotObj.addComponent(MeshComponent, {
                mesh: this.dotMesh,
                material: this.hoverMaterial || this.defaultMaterial,
            });
            this._dotObj.setScalingLocal([this.dotScale, this.dotScale, this.dotScale]);
        }

        this._cursor = this.object.getComponent('cursor');
        this._interactor = this.object.getComponent('interactor');
    }

    /** Devuelve true si este mando está sujetando el palo, la bola u otro objeto interactivo. */
    _isHoldingSomething() {
        // 1. ¿Está agarrando la bola? (ball-spawner)
        const sp = BallSpawner.instance;
        if (sp && sp._holdSide && (!this._side || sp._holdSide === this._side)) {
            return true;
        }

        // 2. ¿Está agarrando algún palo u objeto con club-grabbable?
        for (const club of ClubGrabbable.instances) {
            if (!club._holds) continue;
            if (this._side) {
                if (club._holds[this._side]) return true;
            } else if (
                club._holds.left?.hand === this.object ||
                club._holds.right?.hand === this.object
            ) {
                return true;
            }
        }

        // 3. ¿Está agarrando algún otro objeto con @wonderlandengine/interaction?
        if (!this._interactor) {
            this._interactor = this.object.getComponent('interactor');
        }
        if (this._interactor) {
            if (this._interactor.grabbing || this._interactor.grabbedObject) {
                return true;
            }
        }

        return false;
    }

    update() {
        if (!this._rayObj) return;

        const session = this.engine.xr?.session ?? this.engine.xrSession ?? null;
        const inVR = !this.onlyInVR || Boolean(session);
        const holding = this.hideWhenGrabbing && this._isHoldingSomething();
        const visible = inVR && !holding;

        this._rayObj.active = visible;
        if (this._dotObj) this._dotObj.active = visible;
        if (!visible) return;

        // Comprobar si el componente `cursor` del mando está golpeando un objeto interactivo
        if (!this._cursor) this._cursor = this.object.getComponent('cursor');

        let length = this.maxLength;
        let isHovering = false;

        if (this._cursor && this._cursor.hoveringObject) {
            isHovering = true;
            if (this._cursor.cursorPos) {
                this.object.getPositionWorld(this._origin);
                const dist = vec3.distance(this._origin, this._cursor.cursorPos);
                if (dist > 0.02 && dist < this.maxLength) {
                    length = dist;
                }
            }
        }

        // Escalar y posicionar el rayo hacia adelante (-Z en el espacio local del mando)
        const half = length * 0.5;
        this._rayObj.setPositionLocal([0, 0, -half]);
        this._rayObj.setScalingLocal([this.thickness, this.thickness, half]);

        // Colocar el punto final en la punta del rayo
        if (this._dotObj) {
            this._dotObj.setPositionLocal([0, 0, -length]);
            const s = isHovering ? this.dotScale * 1.4 : this.dotScale;
            this._dotObj.setScalingLocal([s, s, s]);
        }

        // Cambiar material cuando apunta a un botón / cursor-target
        const mat = isHovering && this.hoverMaterial ? this.hoverMaterial : this.defaultMaterial;
        if (this._rayMeshComp && this._rayMeshComp.material !== mat) {
            this._rayMeshComp.material = mat;
        }
        if (this._dotMeshComp && this._dotMeshComp.material !== mat) {
            this._dotMeshComp.material = mat;
        }
    }
}