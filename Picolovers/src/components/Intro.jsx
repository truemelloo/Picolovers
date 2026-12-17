// Animação inicial da marca.

import React, { useRef, useLayoutEffect } from 'react'
import { edge } from '../lib/render.js'
import { Mascot } from './Mascot.jsx'

export function Intro({ flavor }) {
  const fill = useRef(),
    cover = useRef()
  useLayoutEffect(() => {
    let frame
    const start = performance.now()
    const step = (t) => {
      const progress = Math.min(1, (t - start) / 2250)
      fill.current.setAttribute('d', edge(Math.min(1, progress * 3.25)))
      cover.current.setAttribute('d', edge(1 - Math.max(0, (progress - 0.51) / 0.49), 2.7))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div className="intro" aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <clipPath id="pour" clipPathUnits="objectBoundingBox">
            <path ref={fill} transform="scale(.01)" />
          </clipPath>
          <clipPath id="drain" clipPathUnits="objectBoundingBox">
            <path ref={cover} d={edge(1)} transform="translate(0 1) scale(.01 -.01)" />
          </clipPath>
        </defs>
      </svg>
      <div className="flow">
        <Mascot scene="hello" />
        <img src={flavor.fruit + '0.webp'} />
        <img src="/brand/picolovers.png" alt="" />
        <img src={flavor.fruit + '1.webp'} />
      </div>
    </div>
  )
}
