"use client";

import { motion } from "motion/react";

const STEPS = [
  {
    n: "01",
    title: "Tell us where you are — and what you're good at",
    body: "A short survey on your time, your skills, and the causes you care about. No CV, no jargon.",
  },
  {
    n: "02",
    title: "We match you, closest first",
    body: "Opportunities are ranked by distance from you, then by how well they fit what you told us.",
  },
  {
    n: "03",
    title: "Show up. We track the impact.",
    body: "Apply in one tap. Your hours, events, and badges build into a record you can point to.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24 md:px-10">
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mb-3 text-[11.5px] font-bold tracking-[0.1em] text-text-muted"
      >
        HOW IT WORKS
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="mb-14 max-w-xl font-display text-3xl font-semibold text-text md:text-4xl"
      >
        Three steps from &ldquo;I want to help&rdquo; to actually helping.
      </motion.h2>

      <div className="grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.12 }}
          >
            <div className="mb-4 font-display text-4xl font-semibold text-primary">
              {step.n}
            </div>
            <h3 className="mb-2 text-lg font-bold text-text">{step.title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {step.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
