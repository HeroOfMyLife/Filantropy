"use client";

import Image from "next/image";
import { motion } from "motion/react";

const VOICES = [
  {
    avatar: "/img/avatar-1-boys-portrait.jpg",
    name: "Tobi A.",
    role: "Volunteer, Lagos",
    quote:
      "I'd wanted to help for months but never knew where to start. Filantropy put a reading club two streets from my house on my screen within a day.",
  },
  {
    avatar: "/img/avatar-2-lagos-women.jpg",
    name: "Ngozi E.",
    role: "Programme Lead, Enugu Care Collective",
    quote:
      "We used to post on WhatsApp groups and hope. Now we post once and the right people find us — people who actually show up.",
  },
  {
    avatar: "/img/avatar-3-farmer.jpg",
    name: "Musa I.",
    role: "Volunteer, Kaduna",
    quote:
      "The distance matching is the whole thing. I don't have data to spare scrolling through opportunities across the country.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-surface-tint">
      <div className="mx-auto max-w-6xl px-6 py-24 md:px-10">
        <p className="mb-3 text-[11.5px] font-bold tracking-[0.1em] text-text-muted">
          VOICES
        </p>
        <h2 className="mb-12 max-w-lg font-display text-3xl font-semibold text-text md:text-4xl">
          People who found each other here.
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {VOICES.map((v, i) => (
            <motion.div
              key={v.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-card border border-border bg-surface p-5"
            >
              <p className="mb-5 text-[13.5px] leading-relaxed text-text-secondary">
                &ldquo;{v.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={v.avatar}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-text">
                    {v.name}
                  </div>
                  <div className="text-xs text-text-muted">{v.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
