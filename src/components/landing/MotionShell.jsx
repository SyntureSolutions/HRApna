"use client";

import { MotionConfig } from "framer-motion";

/** Makes every framer-motion animation on the landing page respect the OS "reduce motion" setting. */
export default function MotionShell({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
