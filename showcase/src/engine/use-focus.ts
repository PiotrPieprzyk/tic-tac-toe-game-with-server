"use client";

import { useCallback, useEffect, useState, type KeyboardEvent, type MouseEvent } from "react";

/**
 * Which item of a diagram is in focus: the hovered or keyboard-focused one, else the pinned one.
 * Hover and focus light an item; a click or tap pins it (and a second click unpins). Escape, the
 * card's × or a click on empty space clears it.
 */
export function useFocus() {
  const [hov, setHov] = useState<string | null>(null);
  const [pin, setPin] = useState<string | null>(null);

  const reset = useCallback(() => {
    setHov(null);
    setPin(null);
  }, []);

  useEffect(() => {
    if (!pin) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") reset();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pin, reset]);

  const bind = (id: string) => ({
    "aria-pressed": pin === id,
    onMouseEnter: () => setHov(id),
    onMouseLeave: () => setHov(null),
    onFocus: () => setHov(id),
    onBlur: () => setHov(null),
    onClick: (e: MouseEvent) => {
      e.stopPropagation();
      setPin((p) => (p === id ? null : id));
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape") reset();
    },
  });

  return {
    /** The item in focus, if any. */
    f: hov ?? pin,
    pin,
    bind,
    reset,
    /** For the section's own onClick: a click on empty space unpins. */
    clear: () => setPin(null),
  };
}

export type Focus = ReturnType<typeof useFocus>;
export type Bind = Focus["bind"];

/** Stops a click inside a card or panel from reaching the section (which would unpin). */
export const stop = (e: MouseEvent) => e.stopPropagation();
