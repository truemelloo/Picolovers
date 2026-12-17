// Janela de diálogo e controle de foco e rolagem.

import React, { useRef, useLayoutEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ panel, close, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={panel}
      aria-label={
        { cart: 'Meu pedido', selector: 'Selecionar sabor', menu: 'Menu', order: 'Experimentar' }[
          panel
        ]
      }
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <button className="round close" aria-label="Fechar" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
