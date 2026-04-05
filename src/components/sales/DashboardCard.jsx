"use client";

import { motion } from "framer-motion";

export function DashboardCard({ children, className = "", noPadding = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden ${
        noPadding ? "" : "p-6"
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
