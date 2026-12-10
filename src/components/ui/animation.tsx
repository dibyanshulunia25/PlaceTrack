"use client";

import {
  motion,
  HTMLMotionProps,
  useReducedMotion,
  animate,
} from "framer-motion";
import * as React from "react";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function FadeIn({
  children,
  delay = 0,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={prefersReduced ? { duration: 0 } : { duration: 0.35, delay, ease: EASE_OUT_EXPO }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SlideUp({
  children,
  delay = 0,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : {
              duration: 0.4,
              delay,
              ease: EASE_OUT_EXPO,
            }
      }
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function ScaleHover({
  children,
  ...props
}: HTMLMotionProps<"div">) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { scale: 1.015 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered word reveal for editorial headlines, with reduced-motion fallback.
 */
export function TextEffect({
  children,
  className,
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const words = children.split(" ");

  if (prefersReduced) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.38,
            delay: delay + idx * 0.035,
            ease: EASE_OUT_EXPO,
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Smooth tabular numeric counter with reduced-motion fallback.
 */
export function SlidingNumber({
  value,
  suffix = "",
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = React.useState(value);

  React.useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(0, value, {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, prefersReduced]);

  return (
    <span className={`tabular-nums ${className || ""}`}>
      {displayValue}
      {suffix}
    </span>
  );
}
