// Revelações de conteúdo e efeitos vinculados à rolagem.

import React, { useLayoutEffect } from 'react'
import { reduced, lite } from '../lib/motion.js'
import { edge } from '../lib/render.js'
const clamp = (n) => Math.min(1, Math.max(0, n))
const smooth = (n) => n * n * (3 - 2 * n)

// Native scroll drives both directions. All layout reads precede the writes,
// and there is no permanent animation loop for a stationary page.
export function useScenes() {
  useLayoutEffect(() => {
    const scenes = [...document.querySelectorAll('main>section, footer')].map((el) => ({
      el,
      path: el.querySelector('.photo-mask path'),
      controls: [
        ...el.querySelectorAll(
          '.editorial,figure,.section-head,.rail,.final h2,.display h2,.final .pill',
        ),
      ],
      active: true,
    }))
    let frame
    function draw() {
      frame = 0
      const vh = innerHeight
      const reads = scenes
        .filter((s) => s.active)
        .map((s) => [
          s,
          s.el.getBoundingClientRect(),
          s.controls.map((node) => node.getBoundingClientRect()),
        ])
      for (const [{ el, controls, path }, bounds, rects] of reads) {
        const rest = reduced.matches
        const shift = rest ? 0 : (bounds.top + bounds.height / 2 - vh / 2) / vh
        el.style.setProperty('--shift', shift.toFixed(4))
        el.style.setProperty('--pass', rest ? 0 : clamp(-bounds.top / bounds.height).toFixed(4))
        const wave = el.querySelector('.divider path')
        if (wave) {
          if (el.classList.contains('catalog'))
            el.style.setProperty('--seam', rest ? 0 : clamp((vh - bounds.top) / 190))
          const phase = shift * 3,
            a = 18 * Math.sin(phase),
            b = 22 * Math.sin(phase + 1.5)
          wave.setAttribute(
            'd',
            'M0 100V43Q100 ' +
              (-10 + a) +
              ' 260 32T580 ' +
              (39 + b) +
              'T930 ' +
              (57 - a) +
              'T1240 ' +
              (40 - b) +
              'T1400 23V100Z',
          )
        }
        rects.forEach((rect, i) => {
          const node = controls[i]
          const step = Math.min(vh * 0.39, Math.max(125, rect.height * 0.58))
          const enter = clamp((vh - rect.top - 8) / step)
          const leave = clamp((rect.bottom - 16) / Math.min(step, rect.height * 0.8))
          const progress = rest ? 1 : smooth(Math.min(enter, leave))
          node.style.setProperty('--reveal', progress.toFixed(4))
          if (node.tagName === 'FIGURE') {
            if (progress < 1 && !lite) {
              path.setAttribute(
                'transform',
                enter < leave ? 'scale(.01)' : 'translate(0 1) scale(.01 -.01)',
              )
              path.setAttribute('d', edge(0.22 + progress * 0.78, 2))
              node.style.clipPath = 'url(#' + path.parentNode.id + ')'
            } else node.style.clipPath = 'none'
          }
        })
      }
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const scene = scenes.find((s) => s.el === target)
          scene.active = isIntersecting
          target.classList.toggle('sleep', !isIntersecting)
        }
        request()
      },
      { rootMargin: '90px 0px' },
    )
    const resize = new ResizeObserver(request)
    scenes.forEach(({ el }) => {
      observer.observe(el)
      resize.observe(el)
    })
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    reduced.addEventListener('change', request)
    draw()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      reduced.removeEventListener('change', request)
    }
  }, [])
}

export function Words({ children }) {
  let index = 0
  function split(nodes) {
    return React.Children.map(nodes, (part) => {
      if (typeof part === 'string')
        return part.split(/(\s+)/).map((token) =>
          !token.trim() ? (
            token
          ) : (
            <span className="word" key={index} style={{ '--i': index++ }}>
              {token}
            </span>
          ),
        )
      return part?.props?.children ? React.cloneElement(part, {}, split(part.props.children)) : part
    })
  }
  return split(children)
}
export function FruitScene({ id, flavor }) {
  return (
    <>
      <svg className="photo-mask" width="0" height="0" aria-hidden>
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path />
          </clipPath>
        </defs>
      </svg>
      <div className="orchard" aria-hidden>
        <img loading="lazy" decoding="async" src={flavor.fruit + '0.webp'} alt="" />
        <img loading="lazy" decoding="async" src="/fruit/folha.webp" alt="" />
        <img
          loading="lazy"
          decoding="async"
          src={id === 'harvest' ? '/fruit/mirtilo1.webp' : '/fruit/morango0.webp'}
          alt=""
        />
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            className="drop"
            style={{
              '--i': i,
              animationDelay: -i * 0.67 + 's',
              width: 4 + (i % 4) * 2 + 'px',
              left: (i % 2 ? 52 + ((i * 17) % 15) : 88 + ((i * 11) % 12)) + '%',
              top: (i % 2 ? 72 + ((i * 13) % 19) : 14 + ((i * 7) % 23)) + '%',
            }}
          />
        ))}
      </div>
    </>
  )
}
