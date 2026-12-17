// Divisor ondulado reutilizado nas seções.

import React from 'react'

export function Wave({ color }) {
  return (
    <svg
      className="divider"
      viewBox="0 0 1400 100"
      preserveAspectRatio="none"
      aria-hidden
      style={{ color }}
    >
      <path d="M0 100V43Q100 -10 260 32T580 39T930 57T1240 40T1400 23V100Z" fill="currentColor" />
    </svg>
  )
}
