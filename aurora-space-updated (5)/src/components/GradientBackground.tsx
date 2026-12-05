import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import type { GradientPreset } from '@/types';
import './GradientBackground.css';

const PRESETS: Record<Exclude<GradientPreset, 'custom'>, { primary: string; secondary: string; accent: string }> = {
  aurora: { primary: '#ff5f1f', secondary: '#ff9d8a', accent: '#ffd3b3' },
  ocean: { primary: '#3f7ed1', secondary: '#5fd4d1', accent: '#a693ff' },
  sunset: { primary: '#ffb385', secondary: '#ff9ad1', accent: '#c3a6ff' },
  midnight: { primary: '#2a2f6b', secondary: '#4b3f9e', accent: '#8b6fd1' },
  minimal: { primary: '#ffe3d0', secondary: '#fff4ea', accent: '#fbd9c7' },
};

export function GradientBackground() {
  const settings = useStore((s) => s.settings);

  const colors = useMemo(() => {
    if (settings.gradientPreset === 'custom') return settings.gradientColors;
    return PRESETS[settings.gradientPreset];
  }, [settings.gradientPreset, settings.gradientColors]);

  const intensity = settings.backgroundIntensity / 100;

  const style = {
    '--bg-primary': colors.primary,
    '--bg-secondary': colors.secondary,
    '--bg-accent': colors.accent,
    '--bg-intensity': intensity,
  } as React.CSSProperties;

  return (
    <div className="hero-mesh" style={style} aria-hidden="true">
      <i className="hero-mesh__orb hero-mesh__orb--a" />
      <i className="hero-mesh__orb hero-mesh__orb--b" />
      <i className="hero-mesh__orb hero-mesh__orb--c" />
      <div className="hero-mesh__fade" />
    </div>
  );
}
