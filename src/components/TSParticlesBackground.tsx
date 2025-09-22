import React from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { ISourceOptions } from '@tsparticles/engine';

interface TSParticlesBackgroundProps {
  variant?: 'services' | 'footer' | 'tracking';
  className?: string;
  id?: string;
  style?: React.CSSProperties;
}

export const TSParticlesBackground: React.FC<TSParticlesBackgroundProps> = ({
  variant = 'services',
  className = 'absolute inset-0 pointer-events-none',
  id = 'tsparticles-bg',
  style
}) => {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  const palette = React.useMemo(
    () => [
      '#3b82f6', // blue-500
      '#f97316', // orange-500
      '#06b6d4', // cyan-500
      '#a855f7', // purple-500
      '#22c55e', // green-500
      '#ef4444', // red-500
      '#f59e0b', // amber-500
      '#8b5cf6', // violet-500
      '#ec4899'  // pink-500
    ],
    []
  );

  const options: ISourceOptions = React.useMemo(() => {
    const base = {
      background: { color: { value: 'transparent' } },
      fullScreen: { enable: false },
      detectRetina: true,
      fpsLimit: 60,
      particles: {
        number: {
          value: variant === 'tracking' ? 90 : variant === 'footer' ? 100 : 60, // Increased particle count
          density: { enable: true, area: 800 }
        },
        color: { value: palette },
        shape: { type: ['circle', 'triangle', 'square'] },
        opacity: {
          value: { min: 0.2, max: 0.65 },
          animation: { enable: true, speed: 0.5, minimumValue: 0.2, sync: false }
        },
        size: {
          value: { min: 1, max: variant === 'footer' ? 3.5 : 3 },
          animation: { enable: true, speed: 2, minimumValue: 0.8, sync: false }
        },
        links: {
          enable: true,
          distance: variant === 'tracking' ? 140 : 120,
          color: '#94a3b8',
          opacity: 0.25, // Explicitly define opacity here
          width: 1
        },
        move: {
          enable: true,
          speed: variant === 'footer' ? 1.2 : 0.9,
          direction: 'none',
          outModes: { default: 'out' },
          random: false,
          straight: false
        },
        shadow: { enable: false },
        twinkle: {
          lines: { enable: true, color: '#ffffff', opacity: 0.2, frequency: 0.02 },
          particles: { enable: true, color: '#ffffff', opacity: 0.25, frequency: 0.03 }
        },
        zIndex: { value: { min: 0, max: 0 } }
      },
      interactivity: {
        detectsOn: 'canvas',
        events: {
          onHover: { enable: false, mode: [] },
          onClick: { enable: false, mode: [] },
          resize: { enable: true }
        },
        modes: {}
      }
    };

    // Variant-specific subtle tweaks
    if (variant === 'services') {
      // Brighten and embolden for services section
      base.particles!.opacity = {
        value: { min: 0.35, max: 0.9 },
        animation: { enable: true, speed: 0.6, minimumValue: 0.35, sync: false }
      } as any;
      base.particles!.links!.opacity = 0.35;
      base.particles!.size!.value = { min: 1.2, max: 3.8 } as any;
      base.particles!.move!.speed = 1.0;
    } else if (variant === 'footer') {
      base.particles!.opacity = {
        value: { min: 0.35, max: 0.75 }, // Increased opacity range
        animation: { enable: true, speed: 0.7, minimumValue: 0.35, sync: false } // Increased opacity animation speed
      } as any;
      base.particles!.links!.opacity = 0.4; // Increased links opacity
      base.particles!.move!.speed = 1.8; // Increased move speed
      base.particles!.size!.value = { min: 1.5, max: 4.5 } as any; // Increased size range
      base.particles!.size!.animation = { enable: true, speed: 3, minimumValue: 0.8, sync: false } as any; // Increased size animation speed
    } else if (variant === 'tracking') {
      base.particles!.links!.opacity = 0.3;
      base.particles!.move!.speed = 1.0;
      base.particles!.size!.value = { min: 1, max: 3.2 } as any;
    }

    return base as ISourceOptions;
  }, [variant, palette]);

  if (!ready) return null;

  return <Particles id={id} className={className} options={options} style={style} />;
};

