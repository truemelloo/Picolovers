// Aparições e animações do mascote da marca.

import React, { useEffect, useRef } from 'react'
import { Heart } from 'lucide-react'
import { play } from '../lib/motion.js'

// The supplied pose is a single cutout. Move it rigidly around its feet.
export function Mascot({ scene }) {
  const ref = useRef()
  useEffect(() => {
    const node = ref.current
    let animation
    function celebrate() {
      animation?.cancel()
      animation = play(
        node,
        [
          { transform: 'none' },
          { transform: 'translateY(-21%) rotate(-10deg)', offset: 0.34 },
          { transform: 'translateY(0) rotate(3deg)', offset: 0.62 },
          { transform: 'translateY(-6%) rotate(-4deg)', offset: 0.8 },
          { transform: 'none' },
        ],
        730,
        'ease-in-out',
      )
      node.querySelectorAll('svg').forEach((heart, i) => {
        play(
          heart,
          [
            { opacity: 0, transform: 'scale(.5)' },
            { opacity: 1, offset: 0.32 },
            {
              opacity: 0,
              transform:
                'translate(' +
                (i - 1) * 105 +
                '%,-' +
                (i === 1 ? 195 : 130) +
                '%) rotate(' +
                (i - 1) * 30 +
                'deg)',
            },
          ],
          790,
        )
      })
    }
    if (scene === 'chef') window.addEventListener('pico:made', celebrate)
    if (scene === 'thanks') celebrate()
    return () => window.removeEventListener('pico:made', celebrate)
  }, [scene])
  return (
    <div className={'mascot ' + scene} ref={ref} aria-hidden="true">
      <img src="/brand/mascote.webp" loading={scene === 'hello' ? 'eager' : 'lazy'} alt="" />
      {['chef', 'thanks'].includes(scene) &&
        [0, 1, 2].map((i) => <Heart fill="currentColor" strokeWidth={0} key={i} />)}
    </div>
  )
}
