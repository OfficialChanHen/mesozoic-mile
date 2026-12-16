import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
// Keep real time on slow devices, instead of stretching every pause and ease.
gsap.ticker.lagSmoothing(0);

/** Eases the picture after the scroll position, so wheel clicks and flicks both read as walking. */
export const glide = (shown: { at: number }, to: number, paint: () => void) =>
  gsap.to(shown, { at: to, duration: 0.6, ease: "power3.out", overwrite: true, onUpdate: paint });

export const halt = (target: object) => gsap.killTweensOf(target);

/** Walks the page to a position, or finishes a swipe already under way. Any scroll by the visitor takes over. */
export const scrollToward = (y: number, swiped: boolean, done: () => void) =>
  gsap.to(window, { scrollTo: { y, autoKill: true }, duration: swiped ? 0.5 : 1.3, ease: swiped ? "power2.out" : "power2.inOut", overwrite: true, onComplete: done, onInterrupt: done });

/** Once scrolling has stopped for a moment, eases to wherever `settle` says. Both ends are shares of the walk. */
export function restOnStops(walk: HTMLElement, length: () => number, settle: (share: number) => number) {
  const trigger = ScrollTrigger.create({
    trigger: walk,
    start: "top top",
    end: () => `+=${length()}`,
    invalidateOnRefresh: true,
    snap: { snapTo: settle, inertia: false, delay: 0.3, duration: { min: 0.6, max: 1 }, ease: "power2.inOut" },
  });
  // ScrollTrigger ignores scrolling in its first half second. Look again for an early visitor.
  const early = gsap.delayedCall(0.6, () => trigger.refresh());
  return () => {
    early.kill();
    trigger.kill();
  };
}
