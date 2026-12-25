import { motion } from "motion/react";
import type { ReactNode } from "react";

interface Props {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

/** The one frame every mode and phase sits in. */
export default function StageCard({ icon, title, subtitle, children }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-3xl border-2 border-slate-700 bg-slate-800 p-5 text-center shadow-[0_6px_0_var(--color-slate-600)] sm:p-8"
    >
      {icon && (
        <div
          aria-hidden
          className="mx-auto flex size-20 items-center justify-center rounded-full border-4 border-brand-500 bg-slate-900 text-4xl"
        >
          {icon}
        </div>
      )}
      <div>
        <h2 className="text-2xl font-semibold">{title}</h2>
        {subtitle && <p className="text-slate-400">{subtitle}</p>}
      </div>
      {children}
    </motion.section>
  );
}
