import { LinearTransition, type WithSpringConfig } from 'react-native-reanimated';

// Every animation uses one of these, so the feel of the whole app is tuned here.
// The phone's "reduce motion" setting turns them all off.

/** Things that move or grow: sheets, digits, bars. */
export const GLIDE = { duration: 380, dampingRatio: 0.86 } satisfies WithSpringConfig;

/** Things that answer a touch. */
export const SNAP = { duration: 220, dampingRatio: 0.65 } satisfies WithSpringConfig;

/** Rows that make room for each other. */
export const REFLOW = LinearTransition.springify()
  .duration(GLIDE.duration)
  .dampingRatio(GLIDE.dampingRatio);

export const FADE = 180;
