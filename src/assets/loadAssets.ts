/// <reference types="vite/client" />
import { Assets } from 'pixi.js';
import type { GridMapData } from '../grid/types';

/** Base path for assets - uses Vite's base so it works when deployed to subpaths. */
const ASSETS_BASE = `${import.meta.env.BASE_URL}assets`;

/**
 * Load the spritesheet texture.
 * Nearest sampling keeps tile edges from blending with the neighboring cell.
 * Linear filtering was mixing the flat green floor with the transparent pixel
 * under it, which drew a dark line on every tile boundary.
 */
export async function loadSpritesheet() {
  const texture = await Assets.load(`${ASSETS_BASE}/spritesheet.png`);
  texture.source.scaleMode = 'nearest';
  return texture;
}

/** Load the title logo. Linear sampling keeps the painted edges smooth when scaled. */
export async function loadTitleScreen() {
  const texture = await Assets.load(`${ASSETS_BASE}/title-screen.png`);
  texture.source.scaleMode = 'linear';
  return texture;
}

/** Load the gridmap JSON asset. */
export async function loadGridMap(): Promise<GridMapData> {
  const res = await fetch(`${ASSETS_BASE}/gridmap.json`);
  if (!res.ok) throw new Error(`Failed to load gridmap: ${res.status}`);
  return res.json();
}
