// Composição visual do sorvete por camadas e prévia do pedido.

import React, { useEffect, useLayoutEffect, useState } from 'react'
import { reduced, play } from '../lib/motion.js'
import { flavors } from '../config/data.js'
import { preload, prepared } from '../lib/images.js'

const brand = '/brand/picolovers.png'
const vessel = ['/builder/casquinha.webp', '/builder/copo-azul.webp']
const syrup = [
  '',
  '/builder/chocolate.webp',
  '/builder/morango-calda.webp',
  '/builder/caramelo.webp',
]
const scoop = (id) => '/builder/' + flavors[id].id + '.webp'
const fruit = (id) => flavors[id].fruit + '0.webp'
const resources = ({ id, cup, sauce }) => [
  scoop(id),
  fruit(id),
  vessel[cup],
  ...(cup ? [brand] : []),
  ...(sauce ? [syrup[sauce]] : []),
]

// Swap the fruit, vessel, scoops, sauce and toppings in a single React commit.
// A superseded request cannot replace the user's newer selection.
export function Preview({ id, balls, cup, sauce, extra }) {
  const next = { id, balls, cup, sauce, extra }
  const [previous, store] = useState(next)
  const [error, setError] = useState(false)
  const files = resources(next)
  const ready = prepared(files)
  useLayoutEffect(() => {
    let current = true
    setError(false)
    if (ready) store(next)
    else
      preload(files)
        .then(() => {
          if (current) store(next)
        })
        .catch(() => {
          if (current) setError(true)
        })
    return () => {
      current = false
    }
  }, [id, balls, cup, sauce, extra])
  useEffect(() => {
    const el = document.querySelector('.studio')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        preload([
          ...vessel,
          ...syrup.slice(1),
          brand,
          ...flavors.flatMap((f) => [scoop(f.index), fruit(f.index)]),
        ]).catch(() => {})
      },
      { rootMargin: '600px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const visible = ready ? next : previous
  return <Studio recipe={visible} busy={!ready} error={error} />
}
// Snapshot the old layout before React commits a decoded recipe. Animate
// from those positions, leaving all final dimensions in the vessel CSS.
class Studio extends React.Component {
  root = React.createRef()
  ghost = null
  getSnapshotBeforeUpdate({ recipe: prev }) {
    const next = this.props.recipe
    if (reduced.matches || !Element.prototype.animate || this.root.current.closest('.sleep'))
      return null
    const swap = prev.cup !== next.cup
    if (!swap && prev.balls === next.balls) return null
    const product = this.root.current.firstElementChild
    const parts = [...product.querySelectorAll(prev.cup ? '.tub,.ball' : '.vessel,.ball')]
    const geometry = parts.map((part) => part.getBoundingClientRect())
    const ghost = swap || prev.balls > next.balls ? product.cloneNode(true) : null
    return { swap, geometry, ghost }
  }
  componentDidUpdate(prev, _, snap) {
    const old = prev.recipe,
      current = this.props.recipe
    if (
      !reduced.matches &&
      (current.balls > old.balls ||
        current.extra.length > old.extra.length ||
        (current.sauce && old.sauce !== current.sauce))
    )
      window.dispatchEvent(new Event('pico:made'))
    if (!snap) return
    const { swap, geometry, ghost } = snap
    const { recipe } = this.props
    const studio = this.root.current,
      product = studio.firstElementChild
    this.ghost?.remove()
    product.getAnimations({ subtree: true }).forEach((a) => {
      if (!a.animationName) a.cancel()
    })
    if (ghost) {
      this.ghost = ghost
      ghost.classList.add('departure')
      ghost.ariaHidden = 'true'
      studio.append(ghost)
      if (!swap) {
        const top = ghost.querySelector('.scoop-' + (prev.recipe.balls - 1))
        ghost.querySelectorAll('.ball,.vessel,.lip,.lip-shadow,.print').forEach((node) => {
          if (node !== top) node.style.visibility = 'hidden'
        })
      }
      const out = play(
        ghost,
        [
          { opacity: 1, transform: 'none' },
          {
            opacity: 0,
            transform: swap
              ? 'translateX(-34%) rotate(-12deg) scale(.84)'
              : 'translateY(-19%) rotate(6deg)',
          },
        ],
        swap ? 320 : 265,
      )
      out.onfinish = () => {
        ghost.remove()
        if (this.ghost === ghost) this.ghost = null
      }
    }
    if (swap) {
      play(
        product,
        [
          { opacity: 0.08, transform: 'translateX(36%) rotate(11deg) scale(.84)' },
          { opacity: 1, transform: 'translateX(-2%) rotate(-2deg)', offset: 0.77 },
          { transform: 'none' },
        ],
        500,
      )
      return
    }
    const parts = [...product.querySelectorAll(recipe.cup ? '.tub,.ball' : '.vessel,.ball')]
    const bounds = parts.map((part) => part.getBoundingClientRect())
    const dx = (idx) =>
      geometry[idx].left + geometry[idx].width / 2 - bounds[idx].left - bounds[idx].width / 2
    const dy = (idx) =>
      geometry[idx].top + geometry[idx].height / 2 - bounds[idx].top - bounds[idx].height / 2
    parts.forEach((part, i) => {
      if (geometry[i]) {
        // Cup scoops inherit the tub translation from their parent.
        const shift = recipe.cup && i > 0
        const x = dx(i) - (shift ? dx(0) : 0),
          y = dy(i) - (shift ? dy(0) : 0)
        play(
          part,
          [
            {
              transform:
                'translate(' +
                x +
                'px,' +
                y +
                'px) scale(' +
                geometry[i].width / bounds[i].width +
                ')',
            },
            { transform: 'none' },
          ],
          390,
        )
      } else {
        play(
          part,
          [
            { transform: 'translateY(-36%) rotate(-8deg) scale(.75)', opacity: 0 },
            { transform: 'translateY(-16%) rotate(-5deg) scale(.94)', opacity: 1, offset: 0.3 },
            { transform: 'translateY(3%) scale(1.025,.96)', offset: 0.69 },
            { transform: 'translateY(-1.8%) scale(.996,1.014)', offset: 0.85 },
            { transform: 'none' },
          ],
          590,
          'cubic-bezier(.38,.1,.36,1)',
        )
      }
    })
  }
  render() {
    const { recipe, busy, error } = this.props
    return (
      <div ref={this.root} className="studio" aria-busy={busy}>
        <Assembly {...recipe} />
        <img className="onSide" decoding="sync" src={fruit(recipe.id)} alt="" />
        {error && <small role="status">Não foi possível carregar a nova prévia.</small>}
      </div>
    )
  }
}

const colors = ['#ffeb96', '#fff', '#5ab7fd', '#eb2467', '#764727']
function Toppings({ sauce, extra, cup, side }) {
  return (
    <>
      {sauce !== 0 && (
        <img key={sauce} className="syrup" decoding="sync" src={syrup[sauce]} alt="" />
      )}
      {extra.map((k) => (
        <div key={k} className={'sprinkles topping' + k}>
          {Array.from({ length: cup ? 24 : 28 }, (_, n) => {
            // The toppings follow the elliptical dome instead of a rectangular strip.
            const t = n * 2.4 + k * 1.7 + side,
              r = Math.sqrt((n + 0.7) / (cup ? 24 : 28))
            return (
              <i
                key={n}
                style={{
                  left: (cup ? 48 + 36 * r * Math.cos(t) : 49 + 36 * r * Math.cos(t)) + '%',
                  top: (cup ? 24 + 18 * r * Math.sin(t) : 25 + 18 * r * Math.sin(t)) + '%',
                  '--drop-time': ((n * 17 + k * 3) % 28) * 10 + 'ms',
                  '--drift': (n % 2 ? -1 : 1) * (1 + (n % 6)) + 'cqw',
                  rotate: n * 39 + 'deg',
                  backgroundColor: k === 0 ? colors[n % 5] : undefined,
                }}
              />
            )
          })}
        </div>
      ))}
    </>
  )
}

export function Assembly({ id, balls, cup, sauce, extra }) {
  const flavor = flavors[id]
  const scoops = Array.from({ length: balls }, (_, i) => (
    <div className={'ball scoop-' + i} key={i} style={{ '--level': i }}>
      <img className="ice" decoding="sync" src={scoop(id)} alt="" />
      {(i === balls - 1 || (cup === 1 && balls === 2)) && (
        <Toppings {...{ sauce, extra, cup }} side={i} />
      )}
    </div>
  ))
  return (
    <div
      className={'assembly ' + (cup ? 'cup' : 'cone')}
      data-balls={balls}
      data-recipe={flavor.id}
      style={{ '--balls': balls }}
      aria-label={
        'Prévia de ' +
        flavor.name +
        ', ' +
        balls +
        (balls === 1 ? ' bola' : ' bolas') +
        (cup ? ' no copo' : ' na casquinha')
      }
      role="img"
    >
      {cup ? (
        <div className="tub">
          <img decoding="sync" className="vessel" src={vessel[1]} alt="" />
          <div className="mound">{scoops}</div>
          <div className="lip-shadow" />
          <img decoding="sync" className="lip" src={vessel[1]} alt="" />
          <img decoding="sync" className="print" src={brand} alt="" />
        </div>
      ) : (
        <>
          <img decoding="sync" className="vessel" src={vessel[0]} alt="" />
          {scoops}
        </>
      )}
    </div>
  )
}
