import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const pointer = {
  x: -1,
  y: -1,
  inside: false,
};

let listenersInstalled = false;
let helperCount = 0;
let ticking = false;
const scheduledUpdates = new Set<() => void>();

const flushScheduledUpdates = () => {
  ticking = false;
  scheduledUpdates.forEach((update) => update());
};

const scheduleUpdate = (update: () => void) => {
  scheduledUpdates.add(update);
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(flushScheduledUpdates);
};

const updatePointerFromEvent = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.inside = true;
};

const markPointerOutside = () => {
  pointer.inside = false;
};

const installPointerListeners = () => {
  if (listenersInstalled) return;
  listenersInstalled = true;
  window.addEventListener('pointermove', updatePointerFromEvent, {
    passive: true,
  });
  window.addEventListener('pointerenter', updatePointerFromEvent, {
    passive: true,
  });
  document.addEventListener('mouseleave', markPointerOutside);
  document.addEventListener('pointerleave', markPointerOutside);
  window.addEventListener('blur', markPointerOutside);
};

const removePointerListeners = () => {
  if (!listenersInstalled || helperCount > 0) return;
  listenersInstalled = false;
  window.removeEventListener('pointermove', updatePointerFromEvent);
  window.removeEventListener('pointerenter', updatePointerFromEvent);
  document.removeEventListener('mouseleave', markPointerOutside);
  document.removeEventListener('pointerleave', markPointerOutside);
  window.removeEventListener('blur', markPointerOutside);
};

export function createScrollAwareHover(
  container: HTMLElement,
  rowsSelector: string,
  onChange: (index: number | null) => void,
) {
  helperCount += 1;
  installPointerListeners();

  const section = container.closest('section') ?? container;
  const rows = Array.from(container.querySelectorAll<HTMLElement>(rowsSelector));
  let activeIndex: number | null = null;
  let sectionInView = false;

  const applyActiveIndex = (nextIndex: number | null) => {
    if (activeIndex === nextIndex) return;
    activeIndex = nextIndex;
    rows.forEach((row, index) => row.classList.toggle('is-active', index === nextIndex));
    onChange(nextIndex);
  };

  const update = () => {
    scheduledUpdates.delete(update);
    if (!pointer.inside || !sectionInView) {
      applyActiveIndex(null);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const rowRects = rows.map((row) => row.getBoundingClientRect());

    if (
      pointer.x < containerRect.left ||
      pointer.x >= containerRect.right
    ) {
      applyActiveIndex(null);
      return;
    }

    let nextIndex: number | null = null;
    for (let index = 0; index < rows.length; index += 1) {
      const rect = rowRects[index];
      if (rect.top <= pointer.y && pointer.y < rect.bottom) {
        nextIndex = index;
        break;
      }
    }
    applyActiveIndex(nextIndex);
  };

  const schedule = () => scheduleUpdate(update);

  const handlePointerMove = () => schedule();
  const handleScroll = () => schedule();
  const handleRefresh = () => schedule();

  const observer = new IntersectionObserver(
    ([entry]) => {
      sectionInView = entry.isIntersecting;
      schedule();
    },
  );
  observer.observe(section);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('lenis-scroll', handleScroll);
  ScrollTrigger.addEventListener('refresh', handleRefresh);

  schedule();

  return {
    schedule,
    update,
    destroy() {
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('lenis-scroll', handleScroll);
      ScrollTrigger.removeEventListener('refresh', handleRefresh);
      scheduledUpdates.delete(update);
      applyActiveIndex(null);
      rows.forEach((row) => row.classList.remove('is-active'));
      helperCount -= 1;
      removePointerListeners();
      if (scheduledUpdates.size === 0) {
        ticking = false;
      }
      if (helperCount === 0) {
        pointer.inside = false;
        scheduledUpdates.clear();
        ticking = false;
      }
    },
  };
}
