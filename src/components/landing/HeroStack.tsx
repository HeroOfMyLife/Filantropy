"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

type Panel = {
  image: string;
  eyebrow: string;
  headline: string;
  sub: string;
};

const PANELS: Panel[] = [
  {
    image: "/img/hero-1-lagos-market.jpg",
    eyebrow: "FILANTROPY",
    headline: "Find your people. Do good nearby.",
    sub: "Matched to opportunities within your reach — literally.",
  },
  {
    image: "/img/hero-2-learning-outdoors.jpg",
    eyebrow: "THE PROBLEM",
    headline: "People want to help. They just can't find where.",
    sub: "Volunteers and the organisations that need them rarely meet — especially where the internet barely reaches.",
  },
  {
    image: "/img/hero-3-teaching-session.jpg",
    eyebrow: "THE WORK",
    headline: "Real people. Real hours. Real impact.",
    sub: "From teaching kids to feeding elders — matched by cause, skill, and distance.",
  },
  {
    image: "/img/hero-4-kaduna-gathering.jpg",
    eyebrow: "THE IMPACT",
    headline: "Communities coming online, together.",
    sub: "Every hour logged brings someone new into a network they can trust.",
  },
];

function HeroPanel({
  panel,
  index,
  total,
  scrollYProgress,
  reduceMotion,
}: {
  panel: Panel;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const segStart = index / total;
  const segEnd = (index + 1) / total;
  // Small overlap so the wipe has room to breathe before the next one starts.
  const revealStart = index === 0 ? 0 : segStart - (segEnd - segStart) * 0.15;
  const revealEnd = index === 0 ? 0 : segStart + (segEnd - segStart) * 0.5;

  const insetTop = useTransform(
    scrollYProgress,
    index === 0 ? [0, 1] : [revealStart, revealEnd],
    index === 0 ? [0, 0] : [100, 0]
  );
  const clipPath = useTransform(insetTop, (v) => `inset(${v}% 0% 0% 0%)`);

  // Slow parallax scale on the outgoing (already-revealed) image.
  const scale = useTransform(
    scrollYProgress,
    [segStart, segEnd],
    [1, 1.08]
  );

  // Text fades in shortly after the wipe completes, fades out as the next begins.
  const textStart = segStart + (segEnd - segStart) * 0.15;
  const textPeak = segStart + (segEnd - segStart) * 0.35;
  const textOut = segEnd - (segEnd - segStart) * 0.1;
  const textOpacity = useTransform(
    scrollYProgress,
    index === 0
      ? [0, 0.02, textOut, segEnd]
      : [textStart, textPeak, textOut, segEnd],
    [0, 1, 1, 0]
  );
  const textY = useTransform(
    scrollYProgress,
    index === 0 ? [0, 0.05] : [textStart, textPeak],
    [16, 0]
  );

  return (
    <motion.div
      className="absolute inset-0"
      style={reduceMotion ? undefined : { clipPath, zIndex: index }}
    >
      <motion.div
        className="absolute inset-0"
        style={reduceMotion ? undefined : { scale }}
      >
        <Image
          src={panel.image}
          alt=""
          fill
          // All 4 panels share the same on-screen rect (stacked, revealed via
          // clip-path). Native lazy-loading treats a clipped-to-zero element as
          // out of viewport and never fetches it, which would blank-flash mid
          // wipe — so every panel in the stack loads eagerly, not just the first.
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
      </motion.div>

      <motion.div
        className="absolute inset-x-0 bottom-0 px-7 pb-20 md:px-16 md:pb-28"
        style={
          reduceMotion
            ? undefined
            : { opacity: textOpacity, y: textY }
        }
      >
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-[11px] font-bold tracking-[0.14em] text-white/80">
            {panel.eyebrow}
          </p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-white md:text-5xl">
            {panel.headline}
          </h2>
          <p className="mt-4 max-w-xl text-sm text-white/85 md:text-base">
            {panel.sub}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function HeroStack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  if (reduceMotion) {
    // Plain stacked sections — no pinning, no clip-path sweep.
    return (
      <div>
        {PANELS.map((panel, i) => (
          <div key={i} className="relative h-[80vh] w-full overflow-hidden">
            <Image
              src={panel.image}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
            <div className="absolute inset-x-0 bottom-0 px-7 pb-16 md:px-16 md:pb-20">
              <div className="mx-auto max-w-3xl">
                <p className="mb-3 text-[11px] font-bold tracking-[0.14em] text-white/80">
                  {panel.eyebrow}
                </p>
                <h2 className="font-display text-3xl font-semibold leading-tight text-white md:text-5xl">
                  {panel.headline}
                </h2>
                <p className="mt-4 max-w-xl text-sm text-white/85 md:text-base">
                  {panel.sub}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={{ height: `${PANELS.length * 100}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {PANELS.map((panel, i) => (
          <HeroPanel
            key={i}
            panel={panel}
            index={i}
            total={PANELS.length}
            scrollYProgress={scrollYProgress}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </section>
  );
}
