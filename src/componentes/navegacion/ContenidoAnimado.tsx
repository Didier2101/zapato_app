"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function ContenidoAnimado({ children }: { children: ReactNode }) {
  const reducirMovimiento = useReducedMotion();

  return (
    <motion.div
      initial={reducirMovimiento ? false : { y: 8 }}
      animate={{ y: 0 }}
      transition={{ duration: reducirMovimiento ? 0 : 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
