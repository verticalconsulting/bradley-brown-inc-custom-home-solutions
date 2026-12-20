import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { CARPENTER_IMAGE } from "@/lib/servicePhotos";

/* When a visitor clicks a service box on the home page, the box that carries the
   same button on the page it opens comes loose on one side, a small carpenter runs
   in, taps it back into place, and runs off. Plays once per click. */
const INTENT_KEY = "bb_repair_target";
const INTENT_TTL_MS = 10000;

export default function CarpenterRepair() {
  const location = useLocation();
  const [phase, setPhase] = useState("idle");
  const timers = useRef([]);

  useEffect(() => {
    let intent = null;
    try {
      intent = JSON.parse(sessionStorage.getItem(INTENT_KEY) || "null");
    } catch {
      intent = null;
    }
    if (!intent || intent.path !== location.pathname || Date.now() - intent.at > INTENT_TTL_MS) return;
    sessionStorage.removeItem(INTENT_KEY);

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const target = document.querySelector("[data-repair-target]");
    if (!target) return;

    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    later(() => {
      setPhase("loose");
      target.classList.add("bb-board-loose");
    }, 700);
    later(() => setPhase("running"), 1150);
    later(() => setPhase("fixing"), 1950);
    later(() => {
      target.classList.remove("bb-board-loose");
      target.classList.add("bb-board-fixed");
    }, 2450);
    later(() => setPhase("leaving"), 2650);
    later(() => {
      setPhase("idle");
      target.classList.remove("bb-board-fixed");
    }, 3500);

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      target.classList.remove("bb-board-loose", "bb-board-fixed");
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