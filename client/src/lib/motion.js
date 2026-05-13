// Shared Framer Motion variants — keep components consistent.

export const easing = {
  soft: [0.22, 1, 0.36, 1],
  pop: [0.34, 1.56, 0.64, 1],
  emphasized: [0.2, 0, 0, 1],
};

export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.24, ease: easing.soft } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: easing.soft } },
};

export const fadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: easing.soft } },
  exit: { opacity: 0, y: 4, transition: { duration: 0.16, ease: easing.soft } },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: easing.soft } },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.12, ease: easing.soft } },
};

export const slideUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: easing.emphasized } },
  exit: { opacity: 0, y: 8, transition: { duration: 0.18, ease: easing.soft } },
};

export const stagger = (gap = 0.04) => ({
  animate: { transition: { staggerChildren: gap } },
});
