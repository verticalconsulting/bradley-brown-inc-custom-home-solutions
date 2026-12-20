import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CARPENTER_IMAGE } from "@/lib/servicePhotos";
import { setRepairIntent } from "@/lib/repairIntent";

/* One service box on the home page. Hovering it makes the box come loose on one
   side, a small carpenter runs in and taps it back into place, then runs off. */
export default function ServiceCard({ service, photo, Icon, link }) {
  const cardRef = useRef(null);
  const timers = useRef([]);
  const [phase, setPhase] = useState("idle");

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    []
  );

  const playRepair = () => {
    if (phase !== "idle") return;
    const card = cardRef.current;
    if (!card) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    setPhase("loose");
    card.classList.add("bb-board-loose");
    later(() => setPhase("running"), 420);
    later(() => setPhase("fixing"), 1220);
    later(() => {
      card.classList.remove("bb-board-loose");
      card.classList.add("bb-board-fixed");
    }, 1720);
    later(() => setPhase("leaving"), 1920);
    later(() => {
      setPhase("idle");
      card.classList.remove("bb-board-fixed");
    }, 2820);
  };

  const motion =
    phase === "running"
      ? "bb-card-carpenter-in"
      : phase === "fixing"
        ? "bb-carpenter-fix"
        : phase === "leaving"
          ? "bb-card-carpenter-out"
          : "";

  const card = (
    <div
      ref={cardRef}
      onMouseEnter={playRepair}
      className="relative overflow-hidden group h-full p-6 border border-border rounded-xl bg-background cursor-hammer transition-all duration-300 ease-out will-change-transform hover:border-primary hover:shadow-2xl hover:-translate-y-2 hover:rotate-[1.2deg] hover:scale-[1.02]"
    >
      <div className="h-24 mb-4 flex items-end justify-center">
        {photo ? (
          <img
            src={photo.src}
            alt={photo.alt}
            width="200"
            height="200"
            loading="lazy"
            decoding="async"
            className="h-24 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2"
          />
        ) : (
          <div className="w-14 h-14 bg-gradient-to-br from-primary/10 to-primary/20 rounded-xl flex items-center justify-center group-hover:from-primary group-hover:to-primary/80 transition-all duration-300">
            <Icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
          </div>
        )}
      </div>
      <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{service.name}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{service.short_description}</p>

      {(phase === "running" || phase === "fixing" || phase === "leaving") && (
        <div className="pointer-events-none absolute top-2 left-2 h-16 w-16" aria-hidden="true">
          <div className={`h-full w-full overflow-hidden rounded-full bg-white shadow-xl ring-2 ring-primary/30 ${motion}`}>
            <img src={CARPENTER_IMAGE} alt="" className="h-full w-full object-cover object-top" />
          </div>
        </div>
      )}
    </div>
  );

  if (!link) return card;

  return (
    <Link to={link} onClick={() => setRepairIntent(link)} className="block h-full">
      {card}
    </Link>
  );
}