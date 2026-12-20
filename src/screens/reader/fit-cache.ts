import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Font sizes FittedText has already worked out, kept between launches so an ayah
 * seen once never has to be measured again. Keys name the riwayah, the font, the
 * card size and the ayah part, so a change to any of them simply misses.
 */
const STORAGE_KEY = 'ayah-ayah-fit-v1';
/** About 30 KB of JSON at most: plenty for a few layouts' worth of reading. */
const MAX_ENTRIES = 1500;
const SAVE_DELAY_MS = 2000;

const sizes = new Map<string, number>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let loaded: Promise<void> | null = null;

export function fitKey(riwayah: string, font: string, layoutKey: string, itemKey: string): string {
  return `${riwayah}|${font}|${layoutKey}|${itemKey}`;
}

export function getFit(key: string): number | undefined {
  return sizes.get(key);
}

export function setFit(key: string, size: number): void {
  if (sizes.get(key) === size) return;
  sizes.delete(key); // re-insert so the newest stays when trimming
  sizes.set(key, size);
  while (sizes.size > MAX_ENTRIES) sizes.delete(sizes.keys().next().value as string);
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...sizes])).catch(() => {});
  }, SAVE_DELAY_MS);
}

/** Loads the saved sizes once. Measurements made before it finishes are kept. */
export function loadFits(): Promise<void> {
  loaded ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((raw) => {
      if (!raw) return;
      const saved = JSON.parse(raw) as [string, number][];
      for (const [k, v] of saved) if (!sizes.has(k) && typeof v === 'number') sizes.set(k, v);
    })
    .catch(() => {});
  return loaded;
}

/** Test hook. */
export function clearFits(): void {
  sizes.clear();
  loaded = null;
}
