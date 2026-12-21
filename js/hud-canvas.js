import {Component, Property, TextComponent, Alignment, VerticalAlignment} from '@wonderlandengine/api';

const LOG = '[hud-canvas]';

/**
 * Muestra el HUD del Mini Golf:
 * - En ESCRITORIO (sin visor): overlay HTML nítido sobre la pantalla.
 * - En VR (con visor): usa `TextComponent` nativo hijo directo de `vrHead` (EyeLeft),
 *   sin necesitar ningún Plane ni material transparente.
 *
 * Cómo configurarlo en Wonderland Editor:
 * 1. Añade `hud-canvas` al objeto `Player`.
 * 2. Arrastra `EyeLeft` a `vrHead`.
 * 3. Asigna el material de texto (shader `Text`, el que tiene tu fuente) a `textMaterial`
 *    (O bien, si ya tienes objetos con componente `Text`, arrástralos a `vrTotalText` / `vrPopupText`).
 */
export class HudCanvas extends Component {
    static TypeName = 'hud-canvas';
    static instance = null;

    static Properties = {
        /** Arrastra aquí `EyeLeft` para que el texto te siga en VR. */
        vrHead: Property.object(),
        /** Material con shader `Text` (el que incluye la fuente). Se usa si no asignas vrTotalText/vrPopupText. */
        textMaterial: Property.material(),
        /** (Opcional) Objeto existente con componente `Text` para el marcador total en VR. */
        vrTotalText: Property.object(),
        /** (Opcional) Objeto existente con componente `Text` para el popup del hoyo en VR. */
        vrPopupText: Property.object(),
        /** Distancia delante de la cámara en VR (m). */
        distance: Property.float(1.2),
        /** Tamaño del texto total en VR. */
        totalScale: Property.float(0.06),
        /** Tamaño del texto popup en VR. */
        popupScale: Property.float(0.09),
        /** Posición local del marcador total en VR (esquina superior izquierda). */
        totalOffsetX: Property.float(-0.42),
        totalOffsetY: Property.float(0.24),
        /** Posición local vertical del popup del hoyo en VR. */
        popupOffsetY: Property.float(0.02),
        /** Si es true, muestra el HUD en HTML sobre la pantalla en modo escritorio (sin VR). */
        useDomInDesktop: Property.bool(true),
    };

    init() {
        HudCanvas.instance = this;

        this._totalStrokes = 0;
        this._holesPlayed = 0;
        this._popupLines = [];
        this._popupTimer = 0;

        this._domEl = null;
        this._totalObj = null;
        this._totalComp = null;
        this._popupObj = null;
        this._popupComp = null;
        this._dirty = true;
    }

    start() {
        // 1. Preparar los objetos de texto 3D para VR
        this._setupVrTexts();

        // 2. Crear overlay HTML para escritorio
        if (this.useDomInDesktop) {
            this._createDomOverlay();
        }

        this._refreshAll();
        this._dirty = false;
    }

    onDestroy() {
        if (HudCanvas.instance === this) HudCanvas.instance = null;

        if (this._totalObj && !this.vrTotalText) {
            this._totalObj.destroy();
        }
        if (this._popupObj && !this.vrPopupText) {
            this._popupObj.destroy();
        }
        this._totalObj = null;
        this._popupObj = null;

        if (this._domEl && this._domEl.parentNode) {
            this._domEl.parentNode.removeChild(this._domEl);
            this._domEl = null;
        }
    }

    _inVR() {
        return Boolean(this.engine.xr?.session ?? this.engine.xrSession);
    }

    _setupVrTexts() {
        if (!this.vrHead) {
            console.warn(LOG, 'Asigna `vrHead` (EyeLeft) en el Inspector para ver el texto en VR.');
            return;
        }

        // --- Marcador TOTAL ---
        if (this.vrTotalText) {
            this._totalObj = this.vrTotalText;
            this._totalObj.parent = this.vrHead;
            this._totalComp = this._totalObj.getComponent(TextComponent);
        } else if (this.textMaterial) {
            this._totalObj = this.engine.scene.addObject(this.vrHead);
            this._totalComp = this._totalObj.addComponent(TextComponent, {
                material: this.textMaterial,
                text: '',
                alignment: Alignment.Left,
                verticalAlignment: VerticalAlignment.Top,
            });
        }

        if (this._totalObj) {
            this._totalObj.setPositionLocal([this.totalOffsetX, this.totalOffsetY, -this.distance]);
            this._totalObj.setScalingLocal([this.totalScale, this.totalScale, this.totalScale]);
        }

        // --- Popup TEMPORAL del hoyo ---
        if (this.vrPopupText) {
            this._popupObj = this.vrPopupText;
            this._popupObj.parent = this.vrHead;
            this._popupComp = this._popupObj.getComponent(TextComponent);
        } else if (this.textMaterial) {
            this._popupObj = this.engine.scene.addObject(this.vrHead);
            this._popupComp = this._popupObj.addComponent(TextComponent, {
                material: this.textMaterial,
                text: '',
                alignment: Alignment.Center,
                verticalAlignment: VerticalAlignment.Middle,
            });
        }

        if (this._popupObj) {
            this._popupObj.setPositionLocal([0, this.popupOffsetY, -this.distance]);
            this._popupObj.setScalingLocal([this.popupScale, this.popupScale, this.popupScale]);
            this._popupObj.active = false;
        }

        if (!this._totalComp && !this._popupComp) {
            console.warn(
                LOG,
                'Asigna `textMaterial` (un material con shader Text) o los objetos `vrTotalText` / `vrPopupText` para mostrar texto en VR.'
            );
        }
    }

    _createDomOverlay() {
        if (typeof document === 'undefined') return;
        const container = document.createElement('div');
        container.id = 'minigolf-hud-overlay';
        container.style.cssText =
            'position:fixed;inset:0;pointer-events:none;z-index:9999;font-family:sans-serif;';
        container.innerHTML = `
            <div id="mg-hud-total" style="
                position:absolute;top:16px;left:16px;
                background:rgba(15,23,42,0.82);
                border:2px solid rgba(255,255,255,0.25);
                border-radius:12px;padding:10px 16px;
                color:#e2e8f0;line-height:1.35;">
                <div style="font-weight:700;font-size:18px;">Total golpes: <span id="mg-total-strokes">0</span></div>
                <div style="font-size:14px;color:#94a3b8;">Hoyos jugados: <span id="mg-total-holes">0</span></div>
            </div>
            <div id="mg-hud-popup" style="
                display:none;position:absolute;top:50%;left:50%;
                transform:translate(-50%,-50%);
                background:rgba(15,23,42,0.9);
                border:3px solid #38bdf8;
                border-radius:16px;padding:18px 28px;
                color:#ffffff;text-align:center;min-width:260px;">
            </div>
        `;
        document.body.appendChild(container);
        this._domEl = container;
    }

    _refreshAll() {
        const inVR = this._inVR();

        // Actualizar visibility entre DOM (escritorio) y TextComponent (VR)
        if (this._domEl) {
            this._domEl.style.display = inVR ? 'none' : 'block';
            const strokesEl = this._domEl.querySelector('#mg-total-strokes');
            const holesEl = this._domEl.querySelector('#mg-total-holes');
            if (strokesEl) strokesEl.textContent = String(this._totalStrokes);
            if (holesEl) holesEl.textContent = String(this._holesPlayed);

            const popupEl = this._domEl.querySelector('#mg-hud-popup');
            if (popupEl) {
                if (this._popupLines.length > 0) {
                    popupEl.style.display = 'block';
                    popupEl.innerHTML = this._popupLines
                        .map((line, i) =>
                            i === 0
                                ? `<div style="font-size:28px;font-weight:700;color:#38bdf8;margin-bottom:6px;">${line}</div>`
                                : `<div style="font-size:20px;margin:2px 0;">${line}</div>`
                        )
                        .join('');
                } else {
                    popupEl.style.display = 'none';
                }
            }
        }

        // TextComponent en VR
        if (this._totalObj) {
            this._totalObj.active = inVR;
            if (this._totalComp) {
                this._totalComp.text = `Total golpes: ${this._totalStrokes}\nHoyos jugados: ${this._holesPlayed}`;
            }
        }

        if (this._popupObj) {
            const showPopup = inVR && this._popupLines.length > 0;
            this._popupObj.active = showPopup;
            if (showPopup && this._popupComp) {
                this._popupComp.text = this._popupLines.join('\n');
            }
        }
    }

    // --- API pública para golf-hole.js ---

    /** Suma los golpes de un hoyo y muestra el cartel temporalmente. */
    showHoleResult(lines, holeStrokes, duration = 4.0) {
        this._totalStrokes += holeStrokes;
        this._holesPlayed += 1;
        this._popupLines = lines;
        this._popupTimer = duration;
        this._dirty = true;
    }

    /** Reinicia el marcador total (opcional). */
    resetScore() {
        this._totalStrokes = 0;
        this._holesPlayed = 0;
        this._popupLines = [];
        this._popupTimer = 0;
        this._dirty = true;
    }

    update(dt) {
        const inVR = this._inVR();

        // Asegurar cambio instantáneo al entrar o salir de VR
        if (this._totalObj && this._totalObj.active !== inVR) {
            this._dirty = true;
        }
        if (this._domEl) {
            const wantDisplay = inVR ? 'none' : 'block';
            if (this._domEl.style.display !== wantDisplay) {
                this._dirty = true;
            }
        }

        if (this._popupTimer > 0) {
            this._popupTimer -= dt;
            if (this._popupTimer <= 0) {
                this._popupTimer = 0;
                this._popupLines = [];
                this._dirty = true;
            }
        }

        if (this._dirty) {
            this._refreshAll();
            this._dirty = false;
        }
    }
}