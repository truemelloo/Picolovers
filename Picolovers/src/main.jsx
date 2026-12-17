// Ponto de entrada: estado da aplicação, navegação, abertura e carrinho.

import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Check, Palette } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource/lilita-one/latin-400.css'
import { flavors, read, save, applyTheme, navigation } from './config/data.js'
import { fly, reduced } from './lib/motion.js'
import { Hero } from './components/Hero.jsx'
import { Header } from './components/Header.jsx'
import { Intro } from './components/Intro.jsx'
import { Modal } from './components/Modal.jsx'
import { Sections } from './components/Sections.jsx'
import { IceCreamBuilder } from './components/IceCreamBuilder.jsx'
import { ShoppingCart } from './components/ShoppingCart.jsx'
import './styles/base.css'
import './styles/hero.css'
import './styles/store.css'
import './styles/motion.css'
import './styles/header.css'

const first = flavors[read('flavor', 0)] || flavors[0]
applyTheme(first)
if (window.CSS?.registerProperty) {
  for (const [name, initialValue] of Object.entries(first.theme)) {
    try {
      CSS.registerProperty({
        name: '--flavor-' + name,
        syntax: '<color>',
        inherits: true,
        initialValue,
      })
    } catch {}
  }
  requestAnimationFrame(() => document.documentElement.classList.add('ready'))
}
let intro = false
try {
  intro =
    !sessionStorage.getItem('intro') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (navigator.hardwareConcurrency || 4) > 2
  sessionStorage.setItem('intro', '1')
} catch {}

function App() {
  const pending = useRef(null)
  const [thanks, thank] = useState(false)
  const cancelFlight = () => {
    pending.current?.()
    pending.current = null
  }
  useEffect(() => {
    window.addEventListener('pointerdown', cancelFlight, true)
    window.addEventListener('keydown', cancelFlight, true)
    return () => {
      cancelFlight()
      window.removeEventListener('pointerdown', cancelFlight, true)
      window.removeEventListener('keydown', cancelFlight, true)
    }
  }, [])
  useEffect(() => {
    if (!thanks) return
    const timer = setTimeout(() => thank(false), 2100)
    return () => clearTimeout(timer)
  }, [thanks])
  const [selectedFlavor, setSelectedFlavor] = useState(first),
    [panel, open] = useState(null),
    [products, setProducts] = useState(() => read('cart', []))
  const [active, setActive] = useState('inicio'),
    [stuck, setStuck] = useState(false)
  const [loading, show] = useState(intro)
  const [recipe, choose] = useState(first)
  const control = useRef()
  function change(next) {
    applyTheme(next)
    setSelectedFlavor(next)
    if (scrollY < innerHeight * 0.4) choose(next)
    save('flavor', next.index)
  }
  function add(item, source) {
    cancelFlight()
    const key = JSON.stringify([item.id, item.details])
    setProducts((previous) =>
      previous.some((product) => product.key === key)
        ? previous.map((product) =>
            product.key === key ? { ...product, qty: product.qty + item.qty } : product,
          )
        : [...previous, { ...item, key }],
    )
    pending.current = fly(source, () => {
      pending.current = null
      thank(true)
      open('cart')
    })
  }
  function order(next) {
    choose({ ...next })
    document.querySelector('#montar').scrollIntoView()
  }
  useEffect(() => save('cart', products), [products])
  useEffect(() => {
    const timeout = setTimeout(() => show(false), 2450)
    const onScroll = () => {
      setStuck(scrollY > 60)
      setActive(
        navigation
          .filter(
            ([id]) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.48,
          )
          .sort(
            (a, b) =>
              document.getElementById(b[0]).offsetTop - document.getElementById(a[0]).offsetTop,
          )[0]?.[0] || 'inicio',
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    function magnet(e) {
      if (e.pointerType !== 'mouse' || reduced.matches) return
      const button = e.target.closest('.pill')
      if (!button) return
      const rect = button.getBoundingClientRect()
      button.style.translate =
        (e.clientX - rect.x - rect.width / 2) * 0.08 +
        'px ' +
        (e.clientY - rect.y - rect.height / 2) * 0.16 +
        'px'
      button.onpointerleave = () => (button.style.translate = '')
    }
    document.addEventListener('pointermove', magnet)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointermove', magnet)
    }
  }, [])
  function preview(next) {
    open(null)
    control.current(next.index)
    document.getElementById('inicio').scrollIntoView()
  }
  function close() {
    thank(false)
    const dialog = document.querySelector('dialog')
    if (!dialog || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      open(null)
      return
    }
    const exit = dialog
      .querySelector('.inside')
      .animate(
        [
          { opacity: 1 },
          { opacity: 0, transform: panel === 'selector' ? 'translateY(20px)' : 'translateX(55px)' },
        ],
        { duration: 180, easing: 'ease-in' },
      )
    exit.onfinish = () => open(null)
  }
  return (
    <div className={'app ' + (loading ? 'entering' : '')} data-flavor={selectedFlavor.id}>
      <Header {...{ open, stuck, active }} count={products.reduce((a, b) => a + b.qty, 0)} />
      <main>
        <Hero flavor={selectedFlavor} {...{ change, control, open, order }} blocked={!!panel} />
        <Sections {...{ selectedFlavor, preview, add, open }}>
          <IceCreamBuilder {...{ add, recipe }} />
        </Sections>
      </main>
      {panel && (
        <Modal panel={panel} close={close}>
          {panel === 'menu' && (
            <>
              {' '}
              <img
                src="/brand/picolovers.png"
                alt="Picolovers Sorveteria"
                className="menu-logo"
              />{' '}
              <nav>
                {navigation.map(([id, label], i) => (
                  <a
                    key={id}
                    href={'#' + id}
                    onClick={() => open(null)}
                    style={{ animationDelay: i * 60 + 'ms' }}
                  >
                    {label} <ArrowUpRight />
                  </a>
                ))}
                <button onClick={() => open('selector')}>
                  Trocar sabor <Palette />
                </button>
              </nav>
            </>
          )}
          {panel === 'selector' && (
            <>
              <h2>Escolha o sabor</h2>
              <div className="choices">
                {flavors.map((next) => (
                  <button
                    key={next.id}
                    aria-pressed={next === selectedFlavor}
                    onClick={() => {
                      if (active === 'inicio') preview(next)
                      else {
                        control.current(next.index)
                        close()
                      }
                    }}
                    style={{ background: next.theme.background, color: next.theme.text }}
                  >
                    <img src={next.fruit + '0.webp'} alt="" />
                    {next.name}
                    {next === selectedFlavor && <Check size={16} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === 'cart' && (
            <ShoppingCart {...{ products, setProducts, close, thanks }} leave={() => open(null)} />
          )}
        </Modal>
      )}
      {loading && <Intro flavor={first} />}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
