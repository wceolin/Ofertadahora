import { useEffect, useRef } from "react";

/** Permite rolar um carrossel horizontal com a roda do mouse. */
export function useScrollHorizontal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const proximo = Math.min(Math.max(el.scrollLeft + e.deltaY, 0), max);
      if (proximo === el.scrollLeft) return;
      e.preventDefault();
      el.scrollLeft = proximo;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return ref;
}
