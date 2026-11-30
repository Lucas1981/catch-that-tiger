/// <reference types="vite/client" />
import { Howl } from "howler";

/**
 * One frame of sound requests.
 *
 * Gameplay enqueues a request when something audible happens. The game
 * loop dequeues the whole batch at the end of the tick and only then
 * talks to the audio device. Playback stays out of the simulation.
 */
export const SoundId = {
  Pop: "pop",
  Meow: "meow",
  Purr: "purr",
  TitleScreen: "title-screen",
  NewGame: "new-game",
} as const;

export type SoundId = (typeof SoundId)[keyof typeof SoundId];

const SOURCES: Record<SoundId, string> = {
  [SoundId.Pop]: "pop.mp3",
  [SoundId.Meow]: "meow.mp3",
  [SoundId.Purr]: "purr.mp3",
  [SoundId.TitleScreen]: "title-screen.mp3",
  [SoundId.NewGame]: "new-game.mp3",
};

const ASSETS_BASE = `${import.meta.env.BASE_URL}assets/sounds`;

const pending: SoundId[] = [];
const clips = new Map<SoundId, Howl>();

/** Load every effect before the loop starts, so the first request can play. */
export function loadSounds(): Promise<void> {
  const loads = (Object.keys(SOURCES) as SoundId[]).map(
    (id) =>
      new Promise<void>((resolve, reject) => {
        const howl = new Howl({
          src: [`${ASSETS_BASE}/${SOURCES[id]}`],
          preload: true,
          onload: () => resolve(),
          onloaderror: (_soundId, error) => {
            reject(new Error(`Failed to load sound ${id}: ${String(error)}`));
          },
        });
        clips.set(id, howl);
      }),
  );

  return Promise.all(loads).then(() => undefined);
}

/** Request a sound. It plays when this frame's queue is drained. */
export function enqueueSound(id: SoundId): void {
  pending.push(id);
}

/** Play every sound requested during this frame, then clear the queue. */
export function dequeueSounds(): void {
  const batch = pending.splice(0);
  for (const id of batch) {
    clips.get(id)?.play();
  }
}

/** Stop every clip that is still playing and drop anything still queued. */
export function stopAllSounds(): void {
  pending.length = 0;
  for (const howl of clips.values()) {
    howl.stop();
  }
}
