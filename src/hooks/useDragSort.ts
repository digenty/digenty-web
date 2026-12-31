import { CSSProperties, PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

type Drag = { from: number; to: number; offset: number; step: number };

/** How close to the top or bottom edge the pointer must be before the page scrolls, and how fast it does. */
const SCROLL_EDGE = 72;
const SCROLL_SPEED = 10;

const scrollParent = (element: HTMLElement): HTMLElement => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return document.documentElement;
};

/**
 * Drag to reorder a vertical list, with a mouse, a pen or a finger. Give the handle `startDrag` and the
 * `touch-none` class, and each row `rowStyle`. The rows must be the only children of the list.
 * The order changes once, when the row is dropped. Escape cancels.
 */
export const useDragSort = (onMove: (from: number, to: number) => void) => {
  const [drag, setDrag] = useState<Drag | null>(null);
  const stop = useRef<AbortController | null>(null);

  useEffect(() => () => stop.current?.abort(), []);

  const startDrag = (event: ReactPointerEvent<HTMLElement>, from: number) => {
    const list = event.currentTarget.closest<HTMLElement>("ol, ul");
    if (!list || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();

    // Moving a row with a transform does not change these, so they are measured once.
    const rows = Array.from(list.children as HTMLCollectionOf<HTMLElement>, row => ({
      top: row.offsetTop,
      bottom: row.offsetTop + row.offsetHeight,
      middle: row.offsetTop + row.offsetHeight / 2,
    }));
    const row = rows[from];
    const gap = rows.length > 1 ? rows[1].top - rows[0].bottom : 0;
    const scroller = scrollParent(list);
    const { pointerId } = event;
    const startY = event.clientY - list.getBoundingClientRect().top;
    let pointerY = event.clientY;
    let to = from;
    let hasMoved = false;

    stop.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    stop.current = controller;

    const end = () => {
      controller.abort();
      setDrag(null);
    };

    const follow = () => {
      if (signal.aborted) return;
      if (hasMoved) {
        const edges = scroller === document.documentElement ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
        if (pointerY < edges.top + SCROLL_EDGE) scroller.scrollTop -= SCROLL_SPEED;
        else if (pointerY > edges.bottom - SCROLL_EDGE) scroller.scrollTop += SCROLL_SPEED;

        // Measured from the list, so the row stays under the pointer while the page scrolls.
        const wanted = pointerY - list.getBoundingClientRect().top - startY;
        const offset = Math.min(Math.max(wanted, rows[0].top - row.top), rows[rows.length - 1].bottom - row.bottom);
        to = rows.filter((other, index) =>
          index < from ? other.middle <= row.top + offset : index > from && other.middle < row.bottom + offset,
        ).length;
        const next = { from, to, offset, step: row.bottom - row.top + gap };
        setDrag(current => (current?.to === next.to && current.offset === next.offset ? current : next));
      }
      requestAnimationFrame(follow);
    };

    window.addEventListener(
      "pointermove",
      move => {
        if (move.pointerId !== pointerId) return;
        pointerY = move.clientY;
        hasMoved = true;
      },
      { signal },
    );
    window.addEventListener(
      "pointerup",
      up => {
        if (up.pointerId !== pointerId) return;
        end();
        if (to !== from) onMove(from, to);
      },
      { signal },
    );
    window.addEventListener("pointercancel", cancel => cancel.pointerId === pointerId && end(), { signal });
    window.addEventListener("blur", end, { signal });
    window.addEventListener("keydown", key => key.key === "Escape" && end(), { signal });
    requestAnimationFrame(follow);
  };

  const rowStyle = (index: number): CSSProperties | undefined => {
    if (!drag) return undefined;
    if (index === drag.from) return { transform: `translateY(${drag.offset}px)`, position: "relative", zIndex: 1 };
    const shift = index > drag.from && index <= drag.to ? -drag.step : index < drag.from && index >= drag.to ? drag.step : 0;
    return { transform: `translateY(${shift}px)`, transition: "transform 150ms ease" };
  };

  return { draggingIndex: drag?.from ?? null, startDrag, rowStyle };
};
