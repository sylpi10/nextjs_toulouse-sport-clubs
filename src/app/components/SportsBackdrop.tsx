"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Illustrations webp à fond transparent
const SPORTS = ["karate.webp", "cyclisme.webp", "football.webp"];

// Emplacements autour du contenu (en % de l'écran), chacun avec une plage
// de variation pour que la disposition change à chaque visite.
const SLOTS = [
  { side: "left", x: [2, 9], y: [14, 30] },
  { side: "right", x: [2, 8], y: [40, 58] },
  { side: "left", x: [14, 30], y: [66, 78] },
] as const;

type Item = {
  src: string;
  style: CSSProperties;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function SportsBackdrop() {
  const [items, setItems] = useState<Item[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Tirage au sort côté client uniquement (évite un écart d'hydratation)
  useEffect(() => {
    const picks = shuffle(SPORTS).slice(0, SLOTS.length);
    setItems(
      SLOTS.map((slot, i) => ({
        src: `/images/sports/${picks[i]}`,
        style: {
          [slot.side]: `${rand(slot.x[0], slot.x[1])}vw`,
          top: `${rand(slot.y[0], slot.y[1])}vh`,
          height: `${rand(24, 34)}vh`,
          "--speed": rand(0.05, 0.16).toFixed(3),
          "--rot": `${rand(-6, 6).toFixed(1)}deg`,
          "--flip": Math.random() < 0.5 ? -1 : 1,
        } as CSSProperties,
      })),
    );
  }, []);

  // Parallaxe : on expose le scroll en variable CSS, le reste est en CSS
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      rootRef.current?.style.setProperty("--sy", String(window.scrollY));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="sports-backdrop" aria-hidden="true">
      {items.map((item) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={item.src} src={item.src} alt="" style={item.style} />
      ))}
    </div>
  );
}
