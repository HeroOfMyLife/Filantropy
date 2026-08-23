"use client";

import Image from "next/image";
import { motion } from "motion/react";

export default function ClosingCTA() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative h-[420px] w-full">
        <Image
          src="/img/misc-1-danfo-bus.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="max-w-xl font-display text-3xl font-semibold text-white md:text-4xl"
          >
            Someone near you needs exactly what you have to give.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="mt-4 max-w-md text-sm text-white/85"
          >
            Free, always. No commission, no middleman — just people finding people.
          </motion.p>
          <motion.a
            href="/login"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-8 rounded-pill bg-primary px-7 py-3.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover"
          >
            Get started — it&apos;s free
          </motion.a>
        </div>
      </div>
    </section>
  );
}
