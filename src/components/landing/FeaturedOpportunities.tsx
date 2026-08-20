"use client";

import Image from "next/image";
import { motion } from "motion/react";

// Placeholder until Phase 2 wires this to a live Supabase query.
const FEATURED = [
  {
    image: "/img/card-1-children-playing.jpg",
    title: "Weekend Reading Club",
    org: "Lagos Library Trust",
    distance: "0.6 km",
    meta: "Sat, Aug 16 · 10am–12pm · 5 spots left",
  },
  {
    image: "/img/card-2-village-street-kids.jpg",
    title: "Teach Basic Coding",
    org: "Youth Tech Ibadan",
    distance: "1.9 km",
    meta: "Weekly · Tue/Thu · 3 spots left",
  },
  {
    image: "/img/card-3-enugu-women.jpg",
    title: "Community Health Outreach",
    org: "Enugu Care Collective",
    distance: "2.4 km",
    meta: "Flexible schedule · 8 spots left",
  },
];

export default function FeaturedOpportunities() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 md:px-10">
      <div className="mb-12 flex items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-[11.5px] font-bold tracking-[0.1em] text-text-muted">
            HAPPENING NEARBY
          </p>
          <h2 className="max-w-lg font-display text-3xl font-semibold text-text md:text-4xl">
            This is a live app, not a mockup.
          </h2>
        </div>
        <a
          href="/browse"
          className="hidden shrink-0 rounded-pill border border-border px-5 py-2.5 text-[13px] font-bold text-text-secondary transition-colors hover:border-border-hover sm:inline-block"
        >
          Browse all
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="overflow-hidden rounded-card border border-border bg-surface"
          >
            <div className="relative h-[110px] w-full">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[14.5px] font-bold text-text">
                  {item.title}
                </div>
                <div className="shrink-0 whitespace-nowrap rounded-pill bg-accent px-2 py-[3px] text-[10.5px] font-bold text-on-accent">
                  {item.distance}
                </div>
              </div>
              <div className="mb-2.5 mt-[3px] text-[12.5px] text-text-muted">
                {item.org}
              </div>
              <div className="mb-3 text-xs text-text-secondary">
                {item.meta}
              </div>
              <a
                href="/browse"
                className="block rounded-pill bg-primary py-2.5 text-center text-[12.5px] font-bold text-on-primary transition-colors hover:bg-primary-hover"
              >
                View &amp; Apply
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
