import { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { usePrefersReducedMotion } from './useReducedMotion';
import { useMediaQuery } from './useMediaQuery';

export function useApplySettings() {
  const settings = useStore((s) => s.settings);
  const prefersReduced = usePrefersReducedMotion();
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');

  useEffect(() => {
    const isDark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    // status bar / browser chrome colour follows the app theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0e0b0a' : '#f6f4f0');
  }, [settings.theme, systemDark]);

  useEffect(() => {
    const root = document.documentElement.style;
    const blurPx = 8 + (settings.blurAmount / 100) * 34;
    const glassAlpha = 0.55 + (settings.glassAmount / 100) * 0.9;
    const motionScale = prefersReduced ? 0 : Math.max(0.15, settings.animationSpeed / 100);

    root.setProperty('--blur-amount', `${blurPx}px`);
    root.setProperty('--glass-alpha', `${glassAlpha}`);
    root.setProperty('--motion-scale', `${motionScale}`);
    root.setProperty('--dur-micro', `${220 / Math.max(motionScale, 0.4)}ms`);
    root.setProperty('--dur-macro', `${420 / Math.max(motionScale, 0.4)}ms`);
  }, [settings.blurAmount, settings.glassAmount, settings.animationSpeed, prefersReduced]);
}
