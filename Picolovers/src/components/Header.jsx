// Cabeçalho e navegação principal.

import React, { useEffect, useRef } from 'react'
import { ShoppingBag, ArrowUpRight, Menu, Palette } from 'lucide-react'
import { navigation } from '../config/data.js'

function Logo() {
  return (
    <a className="logo" href="#inicio" aria-label="Picolovers · Início">
      <img src="/brand/picolovers.png" alt="Picolovers Sorveteria" fetchPriority="high" />
    </a>
  )
}
export function Header({ open, count, active, stuck }) {
  const menuButton = useRef()
  useEffect(() => {
    // A synthetic click after a swipe may be absent or may hit the
    // dialog's close button. Handle the tap just once on its own target.
    const button = menuButton.current
    let start
    function down(e) {
      start = e.touches.length === 1 ? e.touches[0] : null
    }
    function tap(e) {
      const point = e.changedTouches[0]
      if (
        !start ||
        !point ||
        Math.hypot(point.clientX - start.clientX, point.clientY - start.clientY) > 12
      )
        return
      start = null
      if (e.cancelable) e.preventDefault()
      open('menu')
    }
    button.addEventListener('touchstart', down, { passive: true })
    button.addEventListener('touchend', tap, { passive: false })
    return () => {
      button.removeEventListener('touchstart', down)
      button.removeEventListener('touchend', tap)
    }
  }, [open])
  return (
    <header className={stuck ? 'stuck' : ''}>
      <Logo />
      <nav>
        {navigation.map(([id, label]) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <div className="tools">
        {stuck && (
          <button
            className="palette"
            aria-label="Trocar tema de sabor"
            onClick={() => open('selector')}
          >
            <Palette />
          </button>
        )}
        <button
          className="bag"
          aria-label={'Carrinho, ' + count + ' itens'}
          onClick={() => open('cart')}
        >
          <ShoppingBag />
          <i key={count}>{count}</i>
        </button>
        <a href="#montar" className="pill">
          Fazer pedido <ArrowUpRight size={19} />
        </a>
        <button
          ref={menuButton}
          className="hamburger"
          onClick={() => open('menu')}
          aria-label="Abrir menu"
        >
          <Menu />
        </button>
      </div>
    </header>
  )
}
