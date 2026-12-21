/**
 * /!\ This file is auto-generated.
 *
 * This is the entry point of your standalone application.
 *
 * There are multiple tags used by the editor to inject code automatically:
 *     - `wle:auto-imports:start` and `wle:auto-imports:end`: The list of import statements
 *     - `wle:auto-register:start` and `wle:auto-register:end`: The list of component to register
 */

/* wle:auto-imports:start */
import {Cursor} from '@wonderlandengine/components';
import {CursorTarget} from '@wonderlandengine/components';
import {HowlerAudioListener} from '@wonderlandengine/components';
import {MouseLookComponent} from '@wonderlandengine/components';
import {PlayerHeight} from '@wonderlandengine/components';
import {DefaultInteractorInput} from '@wonderlandengine/interaction';
import {GrabPoint} from '@wonderlandengine/interaction';
import {Grabbable} from '@wonderlandengine/interaction';
import {Interactor} from '@wonderlandengine/interaction';
import {PlayerController} from '@wonderlandengine/interaction';
import {RotationConstraint} from '@wonderlandengine/interaction';
import {TranslationConstraint} from '@wonderlandengine/interaction';
import {BallSpawner} from './ball-spawner.js';
import {ButtonComponent} from './button.js';
import {ClubGrabbable} from './club-grabbable.js';
import {ClubHitter} from './club-hitter.js';
import {ControllerRay} from './controller-ray.js';
import {GolfHole} from './golf-hole.js';
import {HudCanvas} from './hud-canvas.js';
import {PlayerJumpGravity} from './player-jump-gravity.js';
import {StrokeCounterText} from './stroke-counter-text.js';
import {TeleportMenu} from './teleport-menu.js';
/* wle:auto-imports:end */

export default function(engine) {
/* wle:auto-register:start */
engine.registerComponent(Cursor);
engine.registerComponent(CursorTarget);
engine.registerComponent(HowlerAudioListener);
engine.registerComponent(MouseLookComponent);
engine.registerComponent(PlayerHeight);
engine.registerComponent(DefaultInteractorInput);
engine.registerComponent(GrabPoint);
engine.registerComponent(Grabbable);
engine.registerComponent(Interactor);
engine.registerComponent(PlayerController);
engine.registerComponent(RotationConstraint);
engine.registerComponent(TranslationConstraint);
engine.registerComponent(BallSpawner);
engine.registerComponent(ButtonComponent);
engine.registerComponent(ClubGrabbable);
engine.registerComponent(ClubHitter);
engine.registerComponent(ControllerRay);
engine.registerComponent(GolfHole);
engine.registerComponent(HudCanvas);
engine.registerComponent(PlayerJumpGravity);
engine.registerComponent(StrokeCounterText);
engine.registerComponent(TeleportMenu);
/* wle:auto-register:end */
}
