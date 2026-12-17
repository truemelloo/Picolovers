// Catálogo navegável de sabores.

import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Words } from './Scroll.jsx'
import { Wave } from './Wave.jsx'
import { reduced } from '../lib/motion.js'
import { flavors, money, indexOf, pad } from '../config/data.js'

export function Catalogue({ add, preview, selectedFlavor }) {
  const [current, setCurrent] = useState(selectedFlavor.index)
  useEffect(() => setCurrent(selectedFlavor.index), [selectedFlavor])
  const drag = useRef({}),
    track = useRef()
  function step(direction) {
    setCurrent((currentIndex) => indexOf(currentIndex + direction))
  }
  function start(e) {
    if (e.target.closest('button') || e.button !== 0) return
    track.current.classList.add('dragging')
    drag.current = { start: e.clientX }
    track.current.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (!reduced.matches && e.pointerType === 'mouse') {
      const photo = e.target.closest('article')?.querySelector('.photo')
      if (photo) {
        const bounds = photo.getBoundingClientRect()
        photo.style.setProperty(
          '--pitch',
          Math.max(-1, Math.min(1, (2 * (e.clientY - bounds.top)) / bounds.height - 1)),
        )
        photo.style.setProperty(
          '--yaw',
          Math.max(-1, Math.min(1, (2 * (e.clientX - bounds.left)) / bounds.width - 1)),
        )
      }
    }
    if (!track.current.hasPointerCapture(e.pointerId)) return
    const delta = e.clientX - drag.current.start
    track.current.style.translate = delta * 0.62 + 'px'
    drag.current.delta = delta
  }
  function end(e) {
    if (!track.current.hasPointerCapture(e.pointerId)) return
    track.current.releasePointerCapture(e.pointerId)
    if (Math.abs(drag.current.delta) > 35) step(-Math.sign(drag.current.delta))
    track.current.classList.remove('dragging')
    track.current.style.translate = ''
  }
  return (
    <section id="sabores" className="catalog">
      <Wave color="var(--flavor-surface)" />
      <div className="section-head">
        <div>
          <small>A felicidade tem sabor.</small>
          <h2>
            <Words>Nossos sabores</Words>
          </h2>
        </div>
        <div className="arrows">
          <strong aria-live="polite">{pad(current + 1)} / 10</strong>
          <button className="round" aria-label="Voltar no catálogo" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button className="round" aria-label="Avançar no catálogo" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="rail"
        ref={track}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {[-2, -1, 0, 1, 2].map((offset) => {
          const next = flavors[indexOf(current + offset)]
          return (
            <article
              key={next.id}
              data-pos={offset}
              style={{
                '--offset': offset,
                '--pale': next.theme.background,
                '--paint': next.theme.accent,
                '--rotate': next.tilt + 'deg',
              }}
              inert={Math.abs(offset) > 1}
            >
              <div className="photo">
                <img loading="lazy" alt="" src={next.fruit + '0.webp'} />
                <img loading="lazy" src={next.cone} alt={'Sorvete de ' + next.name} />
              </div>
              <h3>
                <span>{next.name}</span>
              </h3>
              <p>{next.description}</p>
              <div className="buy">
                <strong>{money(next.price)}</strong>
                <button
                  className="round"
                  aria-label={'Adicionar ' + next.name + ' ao pedido'}
                  onClick={(e) =>
                    add(
                      {
                        id: next.index,
                        price: next.price,
                        details: 'Casquinha · 2 bolas · Calda da fruta',
                        qty: 1,
                      },
                      e.currentTarget.closest('article').querySelector('.photo img:last-child'),
                    )
                  }
                >
                  <Plus />
                </button>
              </div>
              <button className="text-link" onClick={() => preview(next)}>
                Ver em destaque <ArrowUpRight size={16} />
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
