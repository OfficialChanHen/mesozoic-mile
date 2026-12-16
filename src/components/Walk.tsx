"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { Caption } from "@/components/Caption";
import { Ruler } from "@/components/Ruler";
import { SiteHeader } from "@/components/SiteHeader";
import { StopList } from "@/components/StopList";
import { MILE_START } from "@/data/periods";
import { stops } from "@/data/stops";
import { rememberedPlace, rememberPlace } from "@/lib/place";
import { clampProgress, maAt, nearestStop, restingPoint, stepFrom, stopHref, swipe } from "@/lib/walk";
import { biomeAt } from "@/scene/biomes";
import type { World } from "@/scene/world";

const dates = stops.map((stop) => stop.ma);
const LAST = stops.length - 1;
/** Idle movement is slow, so it doesn't need every frame. */
const IDLE_FRAME = 1000 / 30;

type Motion = typeof import("@/lib/motion");

const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const look = (progress: number) => {
  const { sky } = biomeAt(progress);
  return { "--progress": progress, "--walked": MILE_START - maAt(progress, dates), "--sky": sky[0], "--horizon": sky[1] } as CSSProperties;
};

export function Walk() {
  const walk = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const captions = useRef<HTMLOListElement>(null);
  const progress = useRef(0);
  const motion = useRef<Motion>(null);
  /** Where an arrow press is still scrolling to. */
  const bound = useRef<number>(null);
  const [ma, setMa] = useState(dates[0]);
  const [current, setCurrent] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState<"loading" | "ready" | "still">("loading");

  /** The scroll position in stops. */
  const scrolled = useCallback(() => {
    const el = walk.current!;
    return clampProgress((scrollY - el.offsetTop) / (el.offsetHeight / stops.length), stops.length);
  }, []);

  /** Takes a point between stops too, such as 5.4. */
  const goTo = useCallback((index: number, smooth: boolean) => {
    const el = walk.current!;
    const top = el.offsetTop + (el.offsetHeight / stops.length) * index;
    if (!smooth || prefersStill() || !motion.current) return scrollTo({ top, behavior: "instant" });
    bound.current = index;
    motion.current.scrollToward(top, () => (bound.current = null));
  }, []);

  // A layout effect, so it stops listening before the next page scrolls itself to the top.
  useLayoutEffect(() => {
    let settled: ReturnType<typeof setTimeout>;
    let gone = false;
    let stopResting: (() => void) | undefined;
    let last = 0;
    const shown = { at: 0 };

    const paint = () => {
      const p = shown.at;
      progress.current = p;
      for (const [name, value] of Object.entries(look(p))) stage.current!.style.setProperty(name, String(value));
      [...captions.current!.children].forEach((caption, i) => (caption as HTMLElement).style.setProperty("--away", String(swipe(i, p))));
      setMa(Math.round(maAt(p, dates) * 10) / 10);
      setCurrent(nearestStop(p, stops.length));
    };

    const follow = () => {
      const exact = scrolled();
      rememberPlace(exact);
      const still = prefersStill();
      const to = still ? Math.round(exact) : exact;
      // A leap, such as a link to another stop, shows its new place at once. Scrolling glides there.
      const leap = Math.abs(exact - last) > 1;
      last = exact;
      if (still || leap || !motion.current) {
        motion.current?.halt(shown);
        shown.at = to;
        paint();
      } else motion.current.glide(shown, to, paint);

      const rest = restingPoint(to, stops.length);
      setEnds((was) => (was.start === (rest === 0) && was.end === (rest === LAST) ? was : { start: rest === 0, end: rest === LAST }));
      clearTimeout(settled);
      settled = setTimeout(() => {
        const stop = nearestStop(scrolled(), stops.length);
        const href = stopHref(stop, stops);
        if (location.pathname + location.hash !== href) history.replaceState(history.state, "", href);
      }, 200);
    };

    // Wait a frame so the browser has already moved to a linked stop.
    const first = requestAnimationFrame(async () => {
      // Coming back from another page: the address only knows the stop, so go on to the exact spot.
      const place = rememberedPlace();
      if (place !== null && location.pathname + location.hash === stopHref(nearestStop(place, stops.length), stops)) goTo(place, false);
      follow();
      addEventListener("scroll", follow, { passive: true });
      addEventListener("resize", follow);
      // Without it the walk still follows the scroll, only less smoothly.
      const loaded = await import("@/lib/motion").catch(() => null);
      if (gone) return;
      if (loaded) {
        motion.current = loaded;
        stopResting = loaded.restOnStops(
          walk.current!,
          () => (walk.current!.offsetHeight / stops.length) * LAST,
          (share) => (prefersStill() ? share : restingPoint(share * LAST, stops.length) / LAST),
        );
      }
      setReady(true);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(first);
      clearTimeout(settled);
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
      motion.current?.halt(shown);
      motion.current?.halt(window);
      stopResting?.();
    };
  }, [scrolled, goTo]);

  useEffect(() => {
    let world: World | undefined;
    let frame = 0;
    let gone = false;
    let onScreen = true;
    let changed = true;
    let drawnAt = -1;
    let drawnTime = 0;
    const view = canvas.current!;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!world || !onScreen) return;
      const still = prefersStill();
      const moved = changed || progress.current !== drawnAt;
      if (!moved && (still || now - drawnTime < IDLE_FRAME)) return;
      world.draw(progress.current, still ? 0 : now / 1000);
      changed = false;
      drawnAt = progress.current;
      drawnTime = now;
    };

    const resized = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) world?.resize(width, height);
      changed = true;
    });
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    const lost = (event: Event) => {
      event.preventDefault();
      setScene("still");
    };

    const load = async () => {
      try {
        const { createWorld } = await import("@/scene/world");
        if (gone) return;
        const built = await createWorld(view);
        if (gone) return built.dispose();
        world = built;
        view.addEventListener("webglcontextlost", lost);
        resized.observe(view);
        seen.observe(view);
        world.resize(view.clientWidth, view.clientHeight);
        world.draw(progress.current, 0);
        setScene("ready");
        frame = requestAnimationFrame(tick);
      } catch {
        if (!gone) setScene("still");
      }
    };
    // Let the text and controls settle before the heavy work starts.
    const wait = setTimeout(load, 60);

    return () => {
      gone = true;
      clearTimeout(wait);
      cancelAnimationFrame(frame);
      resized.disconnect();
      seen.disconnect();
      view.removeEventListener("webglcontextlost", lost);
      world?.dispose();
    };
  }, []);

  /** Tabbing to a button in a caption that's off screen walks to its stop. */
  const onFocus = (event: FocusEvent<HTMLOListElement>) => {
    const caption = event.target.closest("li");
    const index = [...event.currentTarget.children].indexOf(caption!);
    if (index >= 0 && index !== nearestStop(progress.current, stops.length)) goTo(index, false);
  };

  return (
    <>
      <SiteHeader>
        <StopList current={current} />
      </SiteHeader>
      <main id="main" ref={walk} data-walk className="walk" style={{ "--stops": stops.length } as CSSProperties}>
        <div ref={stage} className="stage" data-testid="stage" data-ready={ready} data-stop={stops[current].id} data-scene={scene} style={look(0)}>
          <div className="window" data-testid="window">
            <canvas ref={canvas} aria-hidden="true" hidden={scene === "still"} />
            {scene === "still" && <Image src={`/stills/${stops[current].id}.webp`} alt={`The landscape at this stop: ${stops[current].title}`} width={1200} height={675} />}
          </div>
          <Ruler ma={ma} ends={ends} onStep={(by) => goTo(stepFrom(bound.current ?? scrolled(), by, stops.length), true)} />
          <div className="captions">
            <ol ref={captions} onFocus={onFocus}>
              {stops.map((stop, i) => (
                <Caption key={stop.id} stop={stop} index={i} onStart={() => goTo(1, true)} />
              ))}
            </ol>
          </div>
        </div>
        {stops.map((stop, i) => (
          <span key={stop.id} id={stop.id} className="mark" style={{ "--index": i } as CSSProperties} />
        ))}
      </main>
    </>
  );
}
