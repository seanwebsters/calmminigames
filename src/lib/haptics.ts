import { getState } from './store';

type Pattern = 'tap' | 'soft' | 'success' | 'warn' | 'select' | 'thud';
const patterns: Record<Pattern, number | number[]> = {
  tap: 8,
  select: 12,
  soft: 18,
  thud: 26,
  success: [16, 60, 22, 60, 34],
  warn: [30, 50, 30],
};

/** Vibration API: Android Chrome and most mobile browsers. iOS Safari ignores it silently. */
export function haptic(p: Pattern = 'tap') {
  if (!getState().settings.haptics) return;
  try {
    navigator.vibrate?.(patterns[p]);
  } catch {
    /* unsupported */
  }
}
