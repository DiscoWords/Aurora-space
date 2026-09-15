import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import type { GradientPreset } from '@/types';
import './GradientBackground.css';

const PRESETS: Record<Exclude<GradientPreset, 'custom'>, { primary: string; secondary: string; accent: string }> = {
  aurora: { primary: '#8fb0ff', secondary: '#c3a6ff', accent: '#ff9ad1' },
  ocean: { primary: '#3f7ed1', secondary: '#5fd4d1', accent: '#a693ff' },
  sunset: { primary: '#ffb385', secondary: '#ff9ad1', accent: '#c3a6ff' },
  midnight: { primary: '#2a2f6b', secondary: '#4b3f9e', accent: '#8b6fd1' },
  minimal: { primary: '#cfe0ff', secondary: '#f2f2fb', accent: '#e6d8ff' },
};

export function GradientBackground() {
  const settings = useStore((s) => s.settings);

  const colors = useMemo(() => {
    if (settings.gradientPreset === 'custom') return settings.gradientColors;
    return PRESETS[settings.gradientPreset];
  }, [settings.gradientPreset, settings.gradientColors]);

  const intensity = settings.backgroundIntensity / 100;
  const speed = Math.max(0.15, settings.animationSpeed / 100);

  const style = {
    '--bg-primary': colors.primary,
    '--bg-secondary': colors.secondary,
    '--bg-accent': colors.accent,
    '--bg-intensity': intensity,
    '--bg-speed': `${44 / speed}s`,
  } as React.CSSProperties;

  return (
    <div className="gradient-bg" style={style} aria-hidden="true">
      <div className="gradient-bg__blob gradient-bg__blob--a" />
      <div className="gradient-bg__blob gradient-bg__blob--b" />
      <div className="gradient-bg__blob gradient-bg__blob--c" />
      <div className="gradient-bg__grain" />
    </div>
  );
}
