import { useEffect, type RefObject } from 'react';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Scene {
  resize: (width: number, height: number) => void;
  frame: (time: number, seconds: number) => void;
}

/** Ajusta los lienzos a su caja y solo los anima mientras se ven en pantalla. */
export function useLienzo(box: RefObject<HTMLElement | null>, create: () => Scene & { stop?: () => void }) {
  useEffect(() => {
    const element = box.current!;
    const scene = create();
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      scene.frame(now / 1000, Math.min(0.033, (now - last) / 1000));
      last = now;
      frame = requestAnimationFrame(loop);
    };
    const size = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      const { clientWidth: width, clientHeight: height } = element;
      element.querySelectorAll('canvas').forEach(canvas => {
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.getContext('2d')!.setTransform(ratio, 0, 0, ratio, 0, 0);
      });
      scene.resize(width, height);
      scene.frame(performance.now() / 1000, 0);
    });
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    });
    size.observe(element);
    visible.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      visible.disconnect();
      scene.stop?.();
    };
    // La escena se crea una vez; lee los colores del CSS en cada fotograma.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
