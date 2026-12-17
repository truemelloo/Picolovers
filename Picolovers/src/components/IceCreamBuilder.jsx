// Personalização do sorvete e cálculo de preço.

import React, { useState, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { Wave } from './Wave.jsx'
import { Mascot } from './Mascot.jsx'
import { Words } from './Scroll.jsx'
import { Preview } from './Assembly.jsx'
import { Stepper } from './Stepper.jsx'
import { flavors, money } from '../config/data.js'

const sauces = ['Sem calda', 'Chocolate', 'Morango', 'Caramelo']
const extras = ['Granulado', 'Castanha', 'Coco ralado']
export function IceCreamBuilder({ recipe, add }) {
  const [flavorIndex, setFlavorIndex] = useState(recipe.index),
    [scoopCount, setScoopCount] = useState(2),
    [vesselIndex, setVesselIndex] = useState(0),
    [sauceIndex, setSauceIndex] = useState(0),
    [toppingIndexes, setToppingIndexes] = useState([]),
    [quantity, setQuantity] = useState(1)
  useEffect(() => setFlavorIndex(recipe.index), [recipe])
  const selectedFlavor = flavors[flavorIndex],
    price =
      selectedFlavor.price +
      (scoopCount - 2) * 400 +
      (sauceIndex ? 200 : 0) +
      toppingIndexes.length * 150
  const details = [
    vesselIndex ? 'Copo' : 'Casquinha',
    scoopCount + (scoopCount === 1 ? ' bola' : ' bolas'),
    sauceIndex ? 'Calda de ' + sauces[sauceIndex].toLowerCase() : 'Sem calda',
    ...toppingIndexes.map((toppingIndex) => extras[toppingIndex]),
  ].join(' · ')
  function submit() {
    add(
      {
        id: flavorIndex,
        price,
        details,
        qty: quantity,
        options: {
          id: flavorIndex,
          balls: scoopCount,
          cup: vesselIndex,
          sauce: sauceIndex,
          extra: toppingIndexes,
        },
      },
      document.querySelector('.studio > .assembly'),
    )
    setQuantity(1)
  }
  return (
    <section className="builder" id="montar">
      <Wave color="color-mix(in srgb, var(--accent) 54%, var(--bg))" />
      <div className="display">
        <Mascot scene="chef" />
        <small>Do seu jeito</small>
        <h2>
          <Words>Monte seu sorvete</Words>
        </h2>
        <Preview
          id={flavorIndex}
          balls={scoopCount}
          cup={vesselIndex}
          sauce={sauceIndex}
          extra={toppingIndexes}
        />
      </div>
      <div className="options">
        <label>
          Sabor{' '}
          <span className="selectbox">
            <select value={flavorIndex} onChange={(e) => setFlavorIndex(Number(e.target.value))}>
              {flavors.map((next) => (
                <option key={next.id} value={next.index}>
                  {next.name}
                </option>
              ))}
            </select>
            <ChevronDown />
          </span>
        </label>
        <div className="line">
          <div>
            <b>Bolas</b>
            <p>R$ 4,00 por bola extra</p>
          </div>
          <Stepper value={scoopCount} change={setScoopCount} name="bolas" max={3} />
        </div>
        <div className="chips">
          {['Casquinha', 'Copo'].map((label, k) => (
            <button key={label} aria-pressed={vesselIndex === k} onClick={() => setVesselIndex(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="line">
          <b>Cobertura</b>
          <p>+ R$ 2,00</p>
        </div>
        <div className="chips">
          {sauces.map((label, k) => (
            <button key={label} aria-pressed={sauceIndex === k} onClick={() => setSauceIndex(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="line">
          <b>Complementos</b>
          <p>+ R$ 1,50 cada</p>
        </div>
        <div className="chips">
          {extras.map((label, k) => (
            <button
              key={label}
              aria-pressed={toppingIndexes.includes(k)}
              onClick={() =>
                setToppingIndexes(
                  toppingIndexes.includes(k)
                    ? toppingIndexes.filter((n) => n !== k)
                    : [...toppingIndexes, k].sort(),
                )
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="line total">
          <b>Unidades</b>
          <Stepper value={quantity} change={setQuantity} name="unidades" />
        </div>
        <button className="pill primary" onClick={submit}>
          <span>Adicionar ao pedido</span>
          <span aria-live="polite">{money(price * quantity)}</span>
        </button>
      </div>
    </section>
  )
}
