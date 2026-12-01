import { useLayoutEffect, useRef } from "react";

const EASING = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * Plynulá animácia zoznamu (technika FLIP) bez externej knižnice.
 *
 * - položky, ktoré sa posunuli, sa plynulo presunú na nové miesto
 * - nové položky sa zhora vysunú a krátko zvýraznia
 *
 * Použitie: `ref` daj na kontajner (musí mať `position: relative`)
 * a každej položke nastav atribút `data-flip-key`. `signature` sa má
 * zmeniť vždy, keď sa zmení obsah zoznamu (napr. id + stavy položiek).
 */
export function useListAnimation<T extends HTMLElement>(signature: string) {
  const ref = useRef<T>(null);
  const positions = useRef(new Map<string, number>());
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animate = !isFirstRender.current && !reduceMotion;
    const next = new Map<string, number>();

    for (const child of Array.from(container.children)) {
      if (!(child instanceof HTMLElement)) continue;
      const key = child.dataset.flipKey;
      if (!key) continue;

      // offsetTop je relatívne ku kontajneru -> nezávisí od scrollovania
      const top = child.offsetTop;
      next.set(key, top);
      if (!animate) continue;

      const prevTop = positions.current.get(key);
      if (prevTop === undefined) {
        // Nová položka
        child.animate(
          [
            { opacity: 0, transform: "translateY(-16px) scale(0.98)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 450, easing: EASING },
        );
        child.animate(
          [
            { boxShadow: "0 0 0 2px rgb(59 130 246 / 0.7)" },
            { boxShadow: "0 0 0 2px rgb(59 130 246 / 0)" },
          ],
          { duration: 2000, easing: "ease-out" },
        );
      } else if (prevTop !== top) {
        // Posunutá položka: začne na starom mieste a dorazí na nové
        child.animate(
          [
            { transform: `translateY(${prevTop - top}px)` },
            { transform: "none" },
          ],
          { duration: 400, easing: EASING },
        );
      }
    }

    positions.current = next;
    isFirstRender.current = false;
  }, [signature]);

  return ref;
}
