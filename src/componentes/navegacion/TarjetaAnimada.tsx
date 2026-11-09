"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function TarjetaAnimada({ children }: { children: ReactNode }) {
  const reducirMovimiento = useReducedMotion();

  return (
    <motion.div
      whileHover={reducirMovimiento ? undefined : { y: -3 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
