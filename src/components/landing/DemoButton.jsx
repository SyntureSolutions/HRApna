"use client";

import { openDemo } from "./events";

/** Button that opens the global demo modal; usable from server components. */
export default function DemoButton({ source = "landing", className = "", children }) {
  return (
    <button type="button" onClick={() => openDemo(source)} className={className}>
      {children}
    </button>
  );
}
