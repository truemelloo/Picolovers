// Controle reutilizável de quantidade.

import React from 'react'
import { Minus, Plus } from 'lucide-react'

export function Stepper({ value, change, name, max = 99 }) {
  return (
    <div className="stepper">
      <button
        aria-label={'Diminuir ' + name}
        disabled={value === 1}
        onClick={() => change(value - 1)}
      >
        <Minus />
      </button>
      <b>{value}</b>
      <button
        aria-label={'Aumentar ' + name}
        disabled={value >= max}
        onClick={() => change(value + 1)}
      >
        <Plus />
      </button>
    </div>
  )
}
