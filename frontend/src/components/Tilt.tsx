import React, { useRef } from 'react'
import { cn } from '@/lib/utils'

interface TiltProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: number
  glare?: boolean
  scale?: number
}

/** Subtle 3D perspective tilt that follows the pointer (the "4D" feel). */
export function Tilt({ children, className, intensity = 7, glare = true, scale = 1.015, ...rest }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * intensity
    const ry = (px - 0.5) * intensity
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale})`
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
  }

  const onLeave = () => {
    const el = ref.current
    if (el) el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn('tilt relative', className)}
      {...rest}
    >
      {glare && <div className="tilt-glare" />}
      {children}
    </div>
  )
}
