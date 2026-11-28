import { useCallback, useEffect, useState } from 'react';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';
export type FontFamily = 'sans' | 'serif' | 'system';
export type LineSpacing = 'tight' | 'normal' | 'relaxed';
export interface ReaderPrefs {
  size: FontSize;
  family: FontFamily;
  spacing: LineSpacing;
}

const KEY = 'av-reader';
export const DEFAULT_PREFS: ReaderPrefs = { size: 'md', family: 'sans', spacing: 'normal' };
const SIZES: FontSize[] = ['sm', 'md', 'lg', 'xl'];
const FAMILIES: FontFamily[] = ['sans', 'serif', 'system'];
const SPACINGS: LineSpacing[] = ['tight', 'normal', 'relaxed'];

function read(): ReaderPrefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return {
      size: SIZES.includes(p.size) ? p.size : DEFAULT_PREFS.size,
      family: FAMILIES.includes(p.family) ? p.family : DEFAULT_PREFS.family,
      spacing: SPACINGS.includes(p.spacing) ? p.spacing : DEFAULT_PREFS.spacing
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Writes the reading preferences onto <html> as data attributes; index.css reacts to them. */
export function applyReaderPrefs(p: ReaderPrefs) {
  const el = document.documentElement;
  el.dataset.fs = p.size;
  el.dataset.ff = p.family;
  el.dataset.ls = p.spacing;
}

export function useReaderPrefs() {
  const [prefs, setPrefsState] = useState<ReaderPrefs>(read);
  useEffect(() => applyReaderPrefs(prefs), [prefs]);
  const setPrefs = useCallback((patch: Partial<ReaderPrefs>) => {
    setPrefsState((cur) => {
      const next = { ...cur, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);
  return { prefs, setPrefs, reset: () => setPrefs(DEFAULT_PREFS) };
}

/** Called once at start-up so the saved preferences apply before any screen renders. */
export const initReaderPrefs = () => applyReaderPrefs(read());
