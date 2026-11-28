import { createContext, useContext } from 'react';
import type { Reference } from '../../types/content';

interface Ctx {
  refs: Reference[];
  indexOf: (id: string) => number | undefined;
}
export const RefContext = createContext<Ctx>({ refs: [], indexOf: () => undefined });
export const useRefs = () => useContext(RefContext);
export const makeRefCtx = (refs: Reference[]): Ctx => ({
  refs,
  indexOf: (id) => {
    const i = refs.findIndex((r) => r.id === id);
    return i < 0 ? undefined : i + 1;
  }
});
