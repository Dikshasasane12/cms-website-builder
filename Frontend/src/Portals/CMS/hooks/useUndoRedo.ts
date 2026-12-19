import { useCallback, useEffect, useRef, useState } from 'react';

type Options = {
  limit?: number;       // max undo steps kept
  coalesceMs?: number;  // edits closer together than this = ONE undo step
};

function shallowEqual(a: object, b: object): boolean {
  const aKeys = Object.keys(a) as (keyof typeof a)[];
  const bKeys = Object.keys(b);
  return aKeys.length === bKeys.length &&
    aKeys.every((key) => Object.is(a[key], (b as typeof a)[key]));
}

export function useUndoRedo<T extends object>(
  value: T,
  restore: (snapshot: T) => void,
  { limit = 100, coalesceMs = 500 }: Options = {}
) {
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const committed = useRef<T>(value);
  const lastEditAt = useRef(0);
  const pendingRestore = useRef<T | null>(null); // so a restore isn't recorded as a new edit
  const restoreRef = useRef(restore);

  const [flags, setFlags] = useState({ canUndo: false, canRedo: false });

  const syncFlags = useCallback(() => {
    const canUndo = past.current.length > 0;
    const canRedo = future.current.length > 0;
    setFlags((prev) =>
      prev.canUndo === canUndo && prev.canRedo === canRedo ? prev : { canUndo, canRedo });
  }, []);

  useEffect(() => { restoreRef.current = restore; });

  useEffect(() => {
    if (Object.is(committed.current, value)) return;

    const expected = pendingRestore.current;
    pendingRestore.current = null;

    if (expected && shallowEqual(value, expected)) {
      committed.current = value;
      return;
    }

    const now = Date.now();
    if (now - lastEditAt.current > coalesceMs) {
      past.current.push(committed.current);
      if (past.current.length > limit) past.current.shift();
    }

    future.current = []; // a new edit clears redo
    lastEditAt.current = now;
    committed.current = value;
    syncFlags();
  }, [value, coalesceMs, limit, syncFlags]);

  const undo = useCallback(() => {
    const previous = past.current.pop();
    if (!previous) return;
    future.current.push(committed.current);
    committed.current = previous;
    pendingRestore.current = previous;
    lastEditAt.current = 0;
    syncFlags();
    restoreRef.current(previous);
  }, [syncFlags]);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(committed.current);
    committed.current = next;
    pendingRestore.current = next;
    lastEditAt.current = 0;
    syncFlags();
    restoreRef.current(next);
  }, [syncFlags]);

  // Wipe history (used after loading a saved site / Clear All).
  const reset = useCallback((snapshot: T) => {
    past.current = [];
    future.current = [];
    committed.current = snapshot;
    pendingRestore.current = snapshot;
    lastEditAt.current = 0;
    syncFlags();
  }, [syncFlags]);

  return { undo, redo, reset, canUndo: flags.canUndo, canRedo: flags.canRedo };
}