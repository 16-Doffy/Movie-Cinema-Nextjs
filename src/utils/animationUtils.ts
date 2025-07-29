// Utility functions to handle animation properties without conflicts
// This prevents React warnings about mixing shorthand and non-shorthand properties

export interface AnimationConfig {
  name: string;
  duration: string;
  timingFunction: string;
  iterationCount: string;
  direction?: string;
  fillMode?: string;
  playState?: string;
  delay?: string;
}

// Common animation configurations
export const ANIMATIONS = {
  pulse: {
    name: 'pulse',
    duration: '2s',
    timingFunction: 'cubic-bezier(0.4, 0, 0.6, 1)',
    iterationCount: 'infinite',
  },
  fadeIn: {
    name: 'fadeIn',
    duration: '0.6s',
    timingFunction: 'ease-out',
    iterationCount: '1',
  },
  fadeInUp: {
    name: 'fadeInUp',
    duration: '0.8s',
    timingFunction: 'ease-out',
    iterationCount: '1',
  },
  slideUp: {
    name: 'slideUp',
    duration: '0.6s',
    timingFunction: 'ease-out',
    iterationCount: '1',
    fillMode: 'forwards',
  },
  shimmer: {
    name: 'shimmer',
    duration: '2s',
    timingFunction: 'ease-in-out',
    iterationCount: 'infinite',
  },
  gridMove: {
    name: 'grid-move',
    duration: '20s',
    timingFunction: 'linear',
    iterationCount: 'infinite',
  },
  bubbleShift: {
    name: 'bubble-shift',
    duration: '8s',
    timingFunction: 'ease-in-out',
    iterationCount: 'infinite',
  },
} as const;

// Convert animation config to CSS properties
export function getAnimationStyles(
  animation: keyof typeof ANIMATIONS | AnimationConfig,
  delay?: string
): React.CSSProperties {
  const config = typeof animation === 'string' ? ANIMATIONS[animation] : animation;
  
  const styles: React.CSSProperties = {
    animationName: config.name,
    animationDuration: config.duration,
    animationTimingFunction: config.timingFunction,
    animationIterationCount: config.iterationCount,
  };

  // Add optional properties if they exist
  if ('direction' in config && config.direction) {
    styles.animationDirection = config.direction;
  }
  if ('fillMode' in config && config.fillMode) {
    styles.animationFillMode = config.fillMode;
  }
  if ('playState' in config && config.playState) {
    styles.animationPlayState = config.playState;
  }
  if (delay) {
    styles.animationDelay = delay;
  }

  return styles;
}

// Get animation styles with delay for staggered animations
export function getStaggeredAnimationStyles(
  animation: keyof typeof ANIMATIONS | AnimationConfig,
  index: number,
  delayIncrement: number = 50,
  delayUnit: 'ms' | 's' = 'ms'
): React.CSSProperties {
  const delay = `${index * delayIncrement}${delayUnit}`;
  return getAnimationStyles(animation, delay);
}

// Predefined staggered animation helpers
export const staggeredAnimations = {
  pulse: (index: number, delayIncrement: number = 50) =>
    getStaggeredAnimationStyles('pulse', index, delayIncrement),
  fadeIn: (index: number, delayIncrement: number = 50) =>
    getStaggeredAnimationStyles('fadeIn', index, delayIncrement),
  fadeInUp: (index: number, delayIncrement: number = 50) =>
    getStaggeredAnimationStyles('fadeInUp', index, delayIncrement),
  slideUp: (index: number, delayIncrement: number = 50) =>
    getStaggeredAnimationStyles('slideUp', index, delayIncrement),
  shimmer: (index: number, delayIncrement: number = 50) =>
    getStaggeredAnimationStyles('shimmer', index, delayIncrement),
} as const; 