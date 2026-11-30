import { Container, Graphics, Sprite, Text, type Texture } from 'pixi.js';
import type { Renderer } from '../../graphics/Renderer';
import { GameState } from '../GameState';
import type { GameStateSetter } from '../GameState';
import { ENTER_KEYS, waitForFreshKeyPress } from './waitForFreshKeyPress';
import { CONFIG } from '../../config';
import { Animator } from '../../animation/Animator';
import type { AnimationDefinition } from '../../animation/AnimationDefinition';
import { getAgentSpriteSet } from '../../animation/agentSprites';
import { enqueueSound, SoundId, stopAllSounds } from '../../sound/SoundQueue';

const CAST_GAP = 24;

interface CastMember {
  sprite: Sprite;
  animator: Animator;
  baseX: number;
}

let cast: CastMember[] = [];

/**
 * Handler for the TITLE state. Shows the logo toward the top, the five
 * characters animating in place across the middle, and waits for Enter.
 */
export function handleTitle(
  renderer: Renderer,
  setGameState: GameStateSetter,
  overlay: Container,
  spritesheetTexture: Texture,
  titleTexture: Texture,
): void {
  const width = renderer.width;
  const height = renderer.height;

  if (overlay.children.length === 0) {
    enqueueSound(SoundId.TitleScreen);

    const bg = new Graphics().rect(0, 0, width, height).fill(0x000000);
    overlay.addChild(bg);

    const title = new Sprite(titleTexture);
    title.anchor.set(0.5, 0);
    title.eventMode = 'none';
    overlay.addChild(title);

    const sprites = getAgentSpriteSet(spritesheetTexture);
    const clips: AnimationDefinition[] = [
      sprites.enemyFast,
      sprites.enemySlow,
      sprites.playerWalk,
      sprites.preyFast,
      sprites.preySlow,
    ];
    const row = new Container();
    row.eventMode = 'none';
    cast = clips.map((clip, index) => {
      const animator = new Animator(sprites.sheet);
      animator.play(clip);
      const sprite = new Sprite(animator.currentTexture());
      sprite.eventMode = 'none';
      const baseX = index * (CONFIG.tileSize + CAST_GAP);
      sprite.x = baseX;
      sprite.y = 0;
      row.addChild(sprite);
      return { sprite, animator, baseX };
    });
    overlay.addChild(row);

    const prompt = new Text({
      text: 'Press enter to start',
      style: {
        fontFamily: 'Arial',
        fontSize: 24,
        fill: 0xcccccc,
        align: 'center',
      },
    });
    prompt.anchor.set(0.5);
    overlay.addChild(prompt);

    waitForFreshKeyPress(() => {
      stopAllSounds();
      cast = [];
      overlay.removeChildren();
      setGameState(GameState.INITIATION);
    }, ENTER_KEYS);
  }

  for (const member of cast) {
    member.animator.tick();
    member.sprite.texture = member.animator.currentTexture();
    member.sprite.x = member.baseX + member.animator.currentOffsetX();
  }

  const bg = overlay.children[0] as Graphics;
  const title = overlay.children[1] as Sprite;
  const row = overlay.children[2] as Container;
  const prompt = overlay.children[3] as Text;
  layoutTitle(bg, title, row, prompt, width, height);
}

function layoutTitle(
  bg: Graphics,
  title: Sprite,
  row: Container,
  prompt: Text,
  width: number,
  height: number,
): void {
  bg.clear().rect(0, 0, width, height).fill(0x000000);

  // Logo, cast, and prompt share one band of at least 4/5 of the screen.
  const bandTop = Math.round(height * 0.09);
  const bandBottom = Math.round(height * 0.91);

  const memberCount = Math.max(cast.length, 1);
  const rawWidth = memberCount * CONFIG.tileSize + (memberCount - 1) * CAST_GAP;
  const castScale = Math.min(1, (width * 0.92) / rawWidth);
  const castHeight = CONFIG.tileSize * castScale;
  const promptHeight = prompt.height || 24;
  const minGap = 20;

  let titleScale = Math.min(
    (width * 0.8) / title.texture.width,
    (height * 0.42) / title.texture.height,
    1,
  );
  const roomForTitle = bandBottom - bandTop - promptHeight - castHeight - minGap * 2;
  if (title.texture.height * titleScale > roomForTitle) {
    titleScale = Math.max(0.2, roomForTitle / title.texture.height);
  }

  title.scale.set(titleScale);
  title.position.set(Math.round(width / 2), bandTop);

  const titleBottom = bandTop + title.texture.height * titleScale;
  const promptCenter = bandBottom - promptHeight / 2;
  const gap = (promptCenter - promptHeight / 2 - titleBottom - castHeight) / 2;
  const castCenterY = titleBottom + gap + castHeight / 2;

  row.scale.set(castScale);
  row.pivot.set(rawWidth / 2, CONFIG.tileSize / 2);
  row.position.set(Math.round(width / 2), Math.round(castCenterY));
  prompt.position.set(Math.round(width / 2), Math.round(promptCenter));
}
