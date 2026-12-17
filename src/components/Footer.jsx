// Rodapé, contatos e atalhos da loja.

import React from 'react'
import { ShoppingBag, ChevronDown, ArrowUp } from 'lucide-react'
import { navigation, shop } from '../config/data.js'

export function Footer({ open }) {
  return (
    <footer id="contato">
      <a href="#inicio">
        <img src="/brand/picolovers.png" alt="Picolovers" />
      </a>
      <nav>
        {navigation.map(([id, text]) => (
          <a href={'#' + id} key={id}>
            {text}
          </a>
        ))}
      </nav>
      <div>
        <strong>Contato</strong>
        {shop.address && <p>{shop.address}</p>}
        {shop.whatsapp && <a href={'https://wa.me/' + shop.whatsapp}>WhatsApp</a>}
        {shop.email && <a href={'mailto:' + shop.email}>{shop.email}</a>}
        {shop.instagram && <a href={shop.instagram}>Instagram</a>}
        {shop.tiktok && <a href={shop.tiktok}>TikTok</a>}
        {!shop.whatsapp && !shop.email && <p>Loja conceitual, sem atendimento comercial.</p>}
        <button onClick={() => open('cart')} className="text-link">
          Meu pedido <ShoppingBag size={17} />
        </button>
      </div>
      <div>
        <strong>Horário ilustrativo</strong>
        <p>{shop.hours}</p>
        <button className="text-link" onClick={() => open('selector')}>
          Mudar sabor <ChevronDown size={17} />
        </button>
      </div>
      <a href="#inicio" className="round" aria-label="Voltar ao início">
        <ArrowUp />
      </a>
      <div className="legal">
        <span className="legal-notice">
          <span>Picolovers Sorveteria · Projeto conceitual</span>
          <span>Preços e pedidos demonstrativos</span>
        </span>
        <span className="developer-credit">
          <span>© 2026 Desenvolvido por Ana Clara Mello.</span>
          <span className="developer-socials">
            <a
              href="https://github.com/truemelloo"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub de Ana Clara Mello"
              title="GitHub"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.22.48-2.69-1.07-2.69-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.22.82 1.22.82.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82A7.65 7.65 0 018 3.73c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.33c0 .21.15.46.55.38A8 8 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/anaclarasouzamello/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Ana Clara Mello"
              title="LinkedIn"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="3" r="2.75" />
                <path d="M.6 8h4.8v15H.6zM8.5 8h4.6v2.1c.9-1.5 2.5-2.6 4.7-2.6 4.7 0 5.6 3 5.6 6.9V23h-4.8v-7.6c0-1.8-.1-4-2.6-4s-3.1 2-3.1 3.9V23H8.5z" />
              </svg>
            </a>
          </span>
        </span>
      </div>
    </footer>
  )
}
