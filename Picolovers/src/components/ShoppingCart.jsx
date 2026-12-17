// Sacola, edição de itens e mensagem de pedido.

import React, { useState, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Trash2,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react'
import { Mascot } from './Mascot.jsx'
import { Assembly } from './Assembly.jsx'
import { Stepper } from './Stepper.jsx'
import { reduced } from '../lib/motion.js'
import { flavors, money, shop } from '../config/data.js'

export function ShoppingCart({ products, setProducts, close, leave, thanks }) {
  const [showCheckout, setShowCheckout] = useState(false),
    [copied, setCopied] = useState(false),
    [confirmClear, setConfirmClear] = useState(false)
  const total = products.reduce((sum, item) => sum + item.price * item.qty, 0)
  const orderMessage = [
    'Olá, Picolovers! Quero fazer este pedido:',
    ...products.map(
      ({ id, qty, details, price }) =>
        qty +
        ' × ' +
        flavors[id].name +
        ' (' +
        money(price) +
        ' cada)\n' +
        details +
        '\n' +
        money(price * qty),
    ),
    'Total do pedido: ' + money(total),
  ].join('\n\n')
  const area = useRef()
  function edit(key, qty) {
    setProducts((items) =>
      items
        .map((item) => (item.key === key ? { ...item, qty } : item))
        .filter((item) => item.qty > 0),
    )
    setConfirmClear(false)
  }
  async function clipboard() {
    try {
      await navigator.clipboard.writeText(orderMessage)
      setCopied(true)
    } catch {
      area.current.select()
      setCopied(document.execCommand('copy'))
    }
  }
  if (showCheckout)
    return (
      <div className="checkout">
        <h2>{shop.whatsapp ? 'Revisar pedido' : 'Simulação do pedido'}</h2>
        <p>
          {shop.whatsapp
            ? 'Confira os itens antes de abrir o WhatsApp.'
            : 'A Picolovers é uma loja fictícia. Esta é uma prévia da mensagem de WhatsApp. Nenhum pedido foi enviado.'}
        </p>
        <textarea ref={area} readOnly value={orderMessage} aria-label="Mensagem do pedido" />
        {shop.whatsapp ? (
          <a
            className="pill primary"
            href={'https://wa.me/' + shop.whatsapp + '?text=' + encodeURIComponent(orderMessage)}
            rel="noopener"
            target="_blank"
          >
            Abrir WhatsApp <MessageCircle />
          </a>
        ) : (
          <button className="pill primary" onClick={clipboard}>
            {copied ? 'Mensagem copiada' : 'Copiar mensagem'}
            {copied ? <Check /> : <Copy />}
          </button>
        )}
        <button className="text-link" onClick={() => setShowCheckout(false)}>
          <ArrowLeft size={18} /> Editar pedido
        </button>
      </div>
    )
  return (
    <>
      <h2>Meu pedido</h2>
      {thanks && products.length > 0 && (
        <div role="status" className="added">
          <Mascot scene="thanks" />
          Adicionado à sacola!
        </div>
      )}
      {products.length === 0 ? (
        <div className="empty">
          <ShoppingBag size={56} strokeWidth={1.4} />
          <h3>Sua sacola está vazia.</h3>
          <a className="pill primary" href="#sabores" onClick={leave}>
            Explorar sabores <ArrowRight />
          </a>
        </div>
      ) : (
        <>
          <div className="cartlist">
            {products.map(({ id, qty, key, details, price, options }) => (
              <div key={key} className="item">
                <div className="thumb">
                  {options ? <Assembly {...options} /> : <img src={flavors[id].cone} alt="" />}
                </div>
                <div>
                  <h3>{flavors[id].name}</h3>
                  <p>{details}</p>
                  <div className="line">
                    <Stepper
                      value={qty}
                      change={(n) => edit(key, n)}
                      name={'quantidade de ' + flavors[id].name}
                    />
                    <b>{money(price * qty)}</b>
                  </div>
                </div>
                <button
                  aria-label={'Remover ' + flavors[id].name}
                  onClick={(e) => {
                    const el = e.currentTarget.closest('.item')
                    if (reduced.matches) return edit(key, 0)
                    el.animate(
                      [
                        { opacity: 1, height: el.offsetHeight + 'px' },
                        { opacity: 0, transform: 'translateX(45px)', offset: 0.6 },
                        { opacity: 0, height: '0px', paddingBlock: 0 },
                      ],
                      { duration: 325, easing: 'ease-in-out' },
                    )
                      .finished.then(() => edit(key, 0))
                      .catch(() => {})
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          <div className="summary">
            {confirmClear ? (
              <div className="line">
                <button onClick={() => setProducts([])}>Sim, limpar pedido</button>
                <button onClick={() => setConfirmClear(false)}>Cancelar</button>
              </div>
            ) : (
              <button className="text-link" onClick={() => setConfirmClear(true)}>
                Limpar carrinho
              </button>
            )}
            <div className="line">
              Subtotal <span>{money(total)}</span>
            </div>
            <div className="line">
              <strong>Total</strong>
              <strong>{money(total)}</strong>
            </div>
            <button className="pill primary" onClick={() => setShowCheckout(true)}>
              Finalizar pelo WhatsApp <MessageCircle />
            </button>
            <button className="text-link" onClick={close}>
              Continuar escolhendo
            </button>
          </div>
        </>
      )}
    </>
  )
}
