export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const,
  smooth: { type: "spring", stiffness: 300, damping: 25, mass: 0.8 } as const,
  bouncy: { type: "spring", stiffness: 200, damping: 15, mass: 0.5 } as const,
  gentle: { type: "spring", stiffness: 100, damping: 10, mass: 1 } as const,
} as const;

export const transitions = {
  fade: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } as const,
  page: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } as const,
  theme: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } as const,
} as const;

export const variants = {
  fadeUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  staggerContainer: {
    animate: { transition: { staggerChildren: 0.05 } },
  },
  staggerChild: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
  },
} as const;
