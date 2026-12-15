import type { ComponentProps } from 'react'
import { GlassCard } from './vendor/liquid-glass/glass-card'

const optics = {
  tintColor: '#07365c',
  borderColor: '#e1f4ff',
  borderAlpha: 0.55,
  refraction: 0.55,
  dark: { tintColor: '#07365c', tint: 0.66 },
}

export function GlassSurface({
  className,
  ...props
}: ComponentProps<typeof GlassCard>) {
  return (
    <GlassCard
      {...props}
      className={`glass-surface ${className ?? ''}`}
      tint={0.66}
      blur={3}
      optics={optics}
    />
  )
}
