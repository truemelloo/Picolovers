// Cena principal: seleção de sabores, gestos e transições.

import React, { useRef, useLayoutEffect, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowDown, LayoutGrid, Pause, Play } from 'lucide-react'
import { indexOf, flavors, pad } from '../config/data.js'
import { flushSync } from 'react-dom'
import { preload, sceneAssets } from '../lib/images.js'
import { lite } from '../lib/motion.js'
import { setup, edge } from '../lib/render.js'
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (p) => p * p * (3 - 2 * p)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const warm = (flavor) => preload(sceneAssets(flavor)).catch(() => {})
function useTransformation(root, flavor, onChange, control, blocked) {
  const lock = useRef(null),
    progress = useRef(0)
  const selected = useRef(flavor)
  const disabled = useRef(blocked)
  disabled.current = blocked
  selected.current = flavor
  useEffect(() => {
    const el = root.current
    const liquid = el.querySelector('.liquid'),
      path = liquid.querySelector(':scope > path'),
      fill = el.querySelector('#fillCone path'),
      incoming = el.querySelector('.forming'),
      model = el.querySelector('.model')
    let timer,
      frame,
      release = false,
      startTouch
    function paint(p) {
      const tx = lock.current
      tx.p = p
      const next = p >= 0.5
      if (tx.swapped !== next) {
        tx.swapped = next
        flushSync(() => onChange(next ? tx.to : tx.from))
      }
      const t = next ? 1 - p : p
      const ratio = clamp((t - 0.08) * 2.55)
      // Let the next scoop flow over the old one before replacing the texture.
      // The two silhouettes overlap even if the pointer reverses direction.
      progress.current = next ? 0 : 0.32 * ease(clamp((p - 0.27) / 0.22))
      el.style.setProperty('--melt', 0.38 * ratio)
      el.style.setProperty(
        '--pivot',
        tx.from.tilt + (tx.to.tilt - tx.from.tilt) * ease(clamp((p - 0.18) / 0.64)) + 'deg',
      )
      el.classList.toggle('pouring', p > 0.14 && p < 0.86)
      fill.setAttribute('d', edge(ease(clamp((p - 0.13) / 0.34)), tx.to.index))
      incoming.style.opacity = 1 - ease(clamp((p - 0.56) / 0.12))
      model.style.opacity = ease(clamp((Math.abs(p - 0.5) - 0.015) / 0.055))
      el.style.setProperty('--exit', ease(clamp(t * 3.4)))
      el.style.setProperty('--side', next ? '-1' : '1')
      liquid.style.transform = next ? 'scaleY(-1)' : ''
      path.setAttribute(
        'd',
        edge(ease(clamp((next ? 0.85 - p : p - 0.08) / (next ? 0.34 : 0.41))), tx.to.index),
      )
    }
    function end(to) {
      paint(to)
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      lock.current = null
      el.classList.remove('changing', 'pouring')
      el.style.removeProperty('--pivot')
      model.style.removeProperty('opacity')
      incoming.removeAttribute('src')
    }
    function run(to, duration) {
      const start = performance.now(),
        from = lock.current.p
      cancelAnimationFrame(frame)
      function tick(now) {
        const t = clamp((now - start) / duration)
        if (t >= 1) return end(to)
        paint(from + (to - from) * t)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    function begin(i, scrub = false) {
      if (lock.current) return
      const to = flavors[indexOf(i)],
        from = selected.current
      if (to === from) return
      const instant = motion.matches || (!scrub && scrollY > innerHeight * 0.1)
      const tx = { from, to, p: 0, scrub, swapped: false, ready: false }
      lock.current = tx
      async function stage() {
        await preload(sceneAssets(to))
        if (lock.current !== tx) return
        if (instant) {
          lock.current = null
          flushSync(() => onChange(to))
          return
        }
        incoming.src = to.cone
        await incoming.decode()
        if (lock.current !== tx) return
        tx.ready = true
        liquid.style.color = to.theme.primary
        liquid.style.setProperty('--next', to.theme.accent)
        el.classList.add('changing')
        if (scrub) seek(tx, tx.p)
        else {
          paint(0)
          run(1, 2240)
        }
      }
      stage().catch(() => {
        if (lock.current === tx) {
          lock.current = null
          incoming.removeAttribute('src')
        }
      })
    }
    control.current = (i) => {
      const tx = lock.current
      if (tx?.ready) end(tx.swapped ? 1 : 0)
      else lock.current = null
      begin(i)
    }
    function wheel(e) {
      // A passive wheel listener may run just before or just after the
      // compositor has advanced the page. Accept either top position.
      const delta = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1)
      const atStart = scrollY <= 8 || (delta > 0 && Math.abs(scrollY - delta) <= 8)
      if (
        motion.matches ||
        disabled.current ||
        e.ctrlKey ||
        e.deltaY > innerHeight * 0.68 ||
        (!atStart && !lock.current?.scrub) ||
        !e.deltaY ||
        release ||
        innerHeight < 550
      )
        return
      if (lock.current && !lock.current.scrub) return
      if (!lock.current) {
        if (Math.abs(e.deltaY) < 3) return
        const dir = Math.sign(e.deltaY)
        begin(selected.current.index + dir, true)
        lock.current.dir = dir
      }
      const tx = lock.current
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      const p = clamp(tx.p + (tx.dir * delta) / Math.max(620, innerHeight))
      if (!tx.ready) tx.p = p
      else seek(tx, p)
    }
    function seek(tx, p) {
      paint(p)
      if (p === 1 || p === 0) {
        release = p === 1 && tx.dir === 1
        end(p)
        return
      }
      timer = setTimeout(() => {
        const to = p > 0.105 ? 1 : 0
        release = !!(to && tx.dir === 1)
        tx.scrub = false
        run(to, Math.max(300, Math.abs(to - p) * 1700))
      }, 240)
    }
    function reset() {
      if (scrollY > innerHeight * 0.55) release = false
    }
    function key(e) {
      if (
        disabled.current ||
        scrollY > innerHeight * 0.45 ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.target.closest('select,input,textarea,[role="dialog"]')
      )
        return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        begin(selected.current.index + (e.key === 'ArrowLeft' ? -1 : 1))
      }
    }
    function down(e) {
      startTouch = e.touches[0]
    }
    function up(e) {
      if (!startTouch) return
      let dx = startTouch.clientX - e.changedTouches[0].clientX,
        dy = startTouch.clientY - e.changedTouches[0].clientY
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (e.cancelable) e.preventDefault()
        begin(selected.current.index + Math.sign(dx))
      }
      startTouch = null
    }
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchend', up)
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', reset)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      lock.current = null
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', down)
      el.removeEventListener('touchend', up)
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', reset)
    }
  }, [])
  return {
    progress,
    move: (dir) => {
      if (!lock.current) control.current(flavor.index + dir)
    },
  }
}

function Product({ flavor, root, progress, paused }) {
  const canvas = useRef(),
    renderer = useRef()
  useLayoutEffect(() => {
    const c = canvas.current,
      el = root.current ?? c.closest('.hero')
    if (!el) return
    c.style.opacity = 0
    const product = c.parentElement
    product.classList.remove('loaded')
    if (!renderer.current) renderer.current = setup(c)
    let gl = renderer.current,
      alive = true,
      ready = false,
      visible = true
    let x = 0,
      y = 0,
      z = 0,
      tx = 0,
      ty = 0,
      tz = 0,
      frame,
      last = -1,
      tm = 0,
      reset
    if (gl) {
      preload([flavor.cone, flavor.map])
        .then(([img, map]) => {
          if (!alive) return
          gl.load(img, map, flavor.light)
          ready = true
          last = -1
        })
        .catch(() => {})
    }
    function leave() {
      tx = ty = tz = 0
    }
    function point(e) {
      if (motion.matches || paused || lite) return
      const rect = el.getBoundingClientRect()
      tx = 2 * (e.clientX / rect.width - 0.5)
      ty = 2 * ((e.clientY - rect.top) / rect.height - 0.5)
      tz = Math.max(0.43, 1.1 - Math.hypot(tx, ty) * 0.48)
      clearTimeout(reset)
      reset = setTimeout(leave, 2600)
    }
    function draw(t) {
      if (!visible) return
      frame = requestAnimationFrame(draw)
      if (t - tm < (lite ? 32 : 14)) return
      tm = t
      const p = progress.current
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tz - z) < 0.001 && last === p) return
      x += (tx - x) * 0.115
      y += (ty - y) * 0.115
      z += (tz - z) * 0.115
      el.style.setProperty('--mx', x.toFixed(4))
      el.style.setProperty('--my', y.toFixed(4))
      el.style.setProperty('--mz', z.toFixed(4))
      if (ready) {
        gl.draw(x, y, z, p)
        product.classList.add('loaded')
        c.style.opacity = 1
      }
      last = p
    }
    const obs = new IntersectionObserver(([v]) => {
      if (!visible && v.isIntersecting) frame = requestAnimationFrame(draw)
      visible = v.isIntersecting
      el.classList.toggle('offstage', !visible)
    })
    obs.observe(el)
    frame = requestAnimationFrame(draw)
    el.addEventListener('pointermove', point)
    el.addEventListener('pointerleave', leave)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(reset)
      obs.disconnect()
      el.removeEventListener('pointermove', point)
      el.removeEventListener('pointerleave', leave)
    }
  }, [flavor, paused])
  return (
    <div className="product">
      <div className="floating">
        <div className="model">
          <img
            fetchPriority="high"
            decoding="sync"
            src={flavor.cone}
            alt={'Casquinha de ' + flavor.name + ' com duas bolas e calda'}
          />
          <canvas aria-hidden ref={canvas} />
        </div>
        <img className="forming" aria-hidden alt="" decoding="sync" />
      </div>
    </div>
  )
}

export function Seal() {
  return (
    <svg className="seal" viewBox="0 0 150 150" aria-label="Feito à mão com amor" role="img">
      <defs>
        <path id="circle" d="M 75,75 m -57,0 a 57,57 0 1,1 114,0 a 57,57 0 1,1 -114,0" />
      </defs>
      <text>
        <textPath href="#circle" textLength="355">
          FEITO À MÃO ✦ COM AMOR ✦{' '}
        </textPath>
      </text>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="rotate(-12 75 75)"
      >
        <path d="M75 110V96 C55 81 43 73 43 59C43 42 63 35 75 50Q82 41 91 43Q90 53 103 53C113 72 93 83 75 96M44 60Q53 52 58 61T68 61T79 61T91 61T104 61" />
        <path d="m35 83-9 4m16 6-6 8m75-18 9 5m-16 6 6 8" />
      </g>
    </svg>
  )
}
function Decorations({ flavor }) {
  const i = flavor.index
  const items = [0, 1, 1, i === 0 ? 2 : 0, 'leaf', 'leaf', 0]
  return (
    <div className="produce" aria-hidden>
      {items.map((k, j) => (
        <div
          className={'fruit fruit' + j}
          key={j}
          style={{ '--j': j, '--dir': j % 2 ? 1 : -1, '--variation': Math.sin(i * 2 + j * i) * 3 }}
        >
          <img src={k === 'leaf' ? '/fruit/folha.webp' : flavor.fruit + k + '.webp'} alt="" />
        </div>
      ))}
      {Array.from({ length: 19 }, (_, k) => (
        <i
          key={k}
          className="drop"
          style={{
            left: ((k * 31 + i * 7) % 97) + '%',
            top: 18 + ((k * 43 + i * 13) % 61) + '%',
            width: 4 + ((k * 13) % 12),
            animationDelay: -k * 0.83 + 's',
          }}
        />
      ))}
    </div>
  )
}
export function Hero({ flavor, change, control, open, blocked, order }) {
  const root = useRef(null)
  const [paused, setPause] = useState(false)
  const { progress, move } = useTransformation(root, flavor, change, control, blocked)
  useLayoutEffect(() => {
    root.current.classList.toggle('paused', paused)
  }, [paused])
  useEffect(() => {
    const timer = setTimeout(() => {
      warm(flavors[indexOf(flavor.index + 1)])
      if (!lite) warm(flavors[indexOf(flavor.index - 1)])
    }, 1400)
    return () => clearTimeout(timer)
  }, [flavor])
  return (
    <section
      id="inicio"
      aria-label="Sabores em destaque"
      ref={root}
      className="hero"
      style={{ '--tilt': flavor.tilt + 'deg' }}
    >
      <div className="waves" style={{ backgroundImage: 'url(' + flavor.scene + ')' }} />
      <div className="shine" />
      <h1 aria-live="polite">
        <svg viewBox="0 0 1200 260" preserveAspectRatio="none" role="img" aria-label={flavor.name}>
          <text
            x="600"
            y="220"
            textAnchor="middle"
            lengthAdjust="spacingAndGlyphs"
            textLength="1150"
          >
            {flavor.name.toUpperCase()}
          </text>
        </svg>
      </h1>
      <Decorations flavor={flavor} />
      <div className="contact-shadow" />
      <Product root={root} progress={progress} flavor={flavor} paused={paused} />
      <div className="rays" aria-hidden>
        <svg viewBox="0 0 72 68" fill="currentColor">
          <path d="M68 39Q39 1 54 2Q61 0 68 39M51 47Q4 32 14 22Q22 16 51 47M43 60Q-1 72 2 60Q5 51 43 60" />
        </svg>
      </div>
      <div className="copy">
        <b className="mobile-name">{flavor.name}</b>
        <p>{flavor.description}</p>
        <button className="pill primary" onClick={() => order(flavor)}>
          Quero experimentar <ArrowRight />
        </button>
      </div>
      <Seal />
      <div className="herofoot">
        <div className="counter">
          <b>{pad(flavor.index + 1)}</b>
          <span className="track">
            <i style={{ width: (flavor.index + 1) * 10 + '%' }} />
          </span>
          <span>10</span>
          <button
            className="pick"
            aria-label="Selecionar sabor"
            title="Selecionar sabor"
            onClick={() => open('selector')}
          >
            <LayoutGrid size={21} />
          </button>
        </div>
        <a href="#sabores" className="scroll">
          <ArrowDown size={18} /> Explorar sabores
        </a>
        <div className="arrows">
          <button
            className="pause"
            aria-label={paused ? 'Retomar animações' : 'Pausar animações'}
            onClick={() => setPause(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button className="round" aria-label="Sabor anterior" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <button className="round solid" aria-label="Próximo sabor" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <svg className="liquid" aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <clipPath id="fillCone" clipPathUnits="objectBoundingBox">
            <path transform="scale(.01)" />
          </clipPath>
          <linearGradient id="sauce" x2="0" y2="1">
            <stop stopColor="var(--next)" />
            <stop offset=".88" stopColor="currentColor" />
            <stop offset=".975" stopColor="var(--next)" />
            <stop offset="1" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <path fill="url(#sauce)" />
      </svg>
    </section>
  )
}
