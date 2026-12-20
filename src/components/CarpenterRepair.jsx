import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { CARPENTER_IMAGE } from "@/lib/servicePhotos";
import { takeRepairIntent } from "@/lib/repairIntent";

/* When a visitor clicks a service box on the home page, the box carrying the same
   button on the page it opens comes loose on one side, a small carpenter runs in,
   taps it back into place, and runs off. Plays once per click. */
const FIND_TIMEOUT_MS = 6000;

export default function CarpenterRepair() {
  const location = useLocation();
  const [phase, setPhase] = useState("idle");
  const timers = useRef([]);
  const targetRef = useRef(null);

  useEffect(() => {
    if (!takeRepairIntent(location.pathname)) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    const startedAt = Date.now();

    const play = (target) => {
      targetRef.current = target;
      later(() => {
        setPhase("loose");
        target.classList.add("bb-board-loose");
      }, 400);
      later(() => setPhase("running"), 850);
      later(() => setPhase("fixing"), 1650);
      later(() => {
        target.classList.remove("bb-board-loose");
        target.classList.add("bb-board-fixed");
      }, 2150);
      later(() => setPhase("leaving"), 2350);
      later(() => {
        setPhase("idle");
        target.classList.remove("bb-board-fixed");
      }, 3200);
    };

    // The destination page is lazy-loaded, so its button can appear a moment
    // after the route changes. Keep looking briefly instead of giving up.
    const waitForTarget = () => {
      const el = document.querySelector("[data-repair-target]");
      if (el) {
        play(el);
        return;
      }
      if (Date.now() - startedAt > FIND_TIMEOUT_MS) return;
      later(waitForTarget, 120);
    };
    waitForTarget();

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      if (targetRef.current) {
        targetRef.current.classList.remove("bb-board-loose", "bb-board-fixed");
      }
      targetRef.current = null;
    };
  }, [location.pathname]);

  if (phase === "idle" || phase === "loose") return null;

  const motion =
    phase === "running"
      ? "bb-carpenter-in"
      : phase === "fixing"
        ? "bb-carpenter-fix"
        : "bb-carpenter-out";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] h-32" aria-hidden="true">
      <div className={`absolute bottom-0 left-1/2 -ml-14 h-28 w-28 overflow-hidden rounded-full bg-white shadow-2xl ring-2 ring-primary/30 ${motion}`}>
        <img src={CARPENTER_IMAGE} alt="" className="h-full w-full object-cover object-top" />
      </div>
    </div>
  );
}