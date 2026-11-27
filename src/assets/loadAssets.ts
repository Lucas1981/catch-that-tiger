/// <reference types="vite/client" />
import { Assets } from 'pixi.js';
import type { GridMapData } from '../grid/types';

/** Base path for assets - uses Vite's base so it works when deployed to subpaths. */
const ASSETS_BASE = `${import.meta.env.BASE_URL}assets`;

/** Load the spritesheet texture. */
export async function loadSpritesheet() {
  return Assets.load(`${ASSETS_BASE}/spritesheet.png`);
}

/** Load the gridmap JSON asset. */
export async function loadGridMap(): Promise<GridMapData> {
  const res = await fetch(`${ASSETS_BASE}/gridmap.json`);
  if (!res.ok) throw new Error(`Failed to load gridmap: ${res.status}`);
  return res.json();
}
