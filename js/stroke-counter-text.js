import {Component, Property, TextComponent} from '@wonderlandengine/api';
import {BallSpawner} from './ball-spawner.js';

/**
 * Muestra el número de golpes de la bola actual en el hoyo.
 * Colócalo en el objeto que tiene el componente `Text` (por ejemplo, un hijo al lado del palo de golf).
 */
export class StrokeCounterText extends Component {
    static TypeName = 'stroke-counter-text';

    static Properties = {
        /** Texto que aparece delante del número. */
        prefix: Property.string('Golpes: '),
        /** Texto opcional que aparece detrás del número. */
        suffix: Property.string(''),
        /** Si es true, oculta el texto cuando no hay ninguna bola en juego. */
        hideWhenNoBall: Property.bool(false),
    };

    init() {
        this._text = null;
        this._lastStrokes = -1;
        this._lastVisible = null;
    }

    start() {
        this._text = this.object.getComponent(TextComponent);
        if (!this._text) {
            console.warn('[stroke-counter-text] Este objeto no tiene un componente Text.');
        }
        this._updateText();
    }

    update() {
        this._updateText();
    }

    _updateText() {
        if (!this._text) return;

        const sp = BallSpawner.instance;
        const hasBall = Boolean(sp?.ball);
        const visible = !this.hideWhenNoBall || hasBall;

        if (visible !== this._lastVisible) {
            this._lastVisible = visible;
            this._text.active = visible;
        }

        if (!visible) return;

        const strokes = sp ? sp.strokes : 0;
        if (strokes !== this._lastStrokes) {
            this._lastStrokes = strokes;
            this._text.text = `${this.prefix}${strokes}${this.suffix}`;
        }
    }
}