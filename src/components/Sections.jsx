// Seções editoriais e composição da página.

import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Words, FruitScene, useScenes } from './Scroll.jsx'
import { Mascot } from './Mascot.jsx'
import { Catalogue } from './Catalogue.jsx'
import { Footer } from './Footer.jsx'
import { Wave } from './Wave.jsx'
import { flavors, indexOf } from '../config/data.js'

export function Sections({ children, add, preview, open, selectedFlavor }) {
  useScenes()
  return (
    <>
      <Catalogue {...{ add, preview, selectedFlavor }} />
      <section className="story ingredients">
        <Wave color="var(--bg)" />
        <FruitScene id="harvest" flavor={selectedFlavor} />
        <div className="editorial">
          <small>O que vai na casquinha</small>
          <h2>
            <Words>
              Da fruta para a <em>felicidade.</em>
            </Words>
          </h2>
          <p>
            A gente prova a fruta antes de começar. Se a manga está bem doce, a receita muda. Se o
            limão está mais intenso, também. Cada leva tem o sabor da colheita.
          </p>
        </div>
        <figure>
          <img
            loading="lazy"
            src="/story/frutas.webp"
            alt="Mangas, morangos, mirtilos e outras frutas frescas"
          />
        </figure>
        <img className="garnish" loading="lazy" src={selectedFlavor.fruit + '1.webp'} alt="" />
      </section>
      {children}
      <section className="story about" id="historia">
        <Wave color="var(--flavor-surface)" />
        <FruitScene id="friends" flavor={selectedFlavor} />
        <figure>
          <img
            loading="lazy"
            src="/story/amigas.webp"
            alt="Duas amigas com casquinhas de morango e manga"
          />
        </figure>
        <img className="garnish" loading="lazy" src="/fruit/morango2.webp" alt="" />
        <div className="editorial">
          <small>Nossa história</small>
          <h2>
            <Words>
              A vida é mais gostosa com <em>Picolovers!</em>
            </Words>
          </h2>
          <p>
            Tudo começou num domingo de feira. Duas amigas, uma caixa de morangos maduros e uma
            sorveteira emprestada. A primeira leva acabou antes do almoço.
          </p>
          <p>
            Hoje são dez sabores. A gente ainda faz o sorvete em pequenas levas e guarda a primeira
            colherada para dividir.
          </p>
        </div>
      </section>
      <section className="final">
        <Mascot scene="bye" />
        <Wave color="var(--accent)" />
        <div className="waves" style={{ backgroundImage: 'url(' + selectedFlavor.scene + ')' }} />
        <img className="left" loading="lazy" src={selectedFlavor.cone} alt="" />
        <img
          className="right"
          loading="lazy"
          src={flavors[indexOf(selectedFlavor.index + 1)].cone}
          alt=""
        />
        <img className="flair" src={selectedFlavor.fruit + '0.webp'} alt="" />
        <h2>
          <Words>
            Bora de
            <br /> Picolovers?
          </Words>
        </h2>
        <a className="pill primary" href="#montar">
          Monte seu sorvete <ArrowRight />
        </a>
      </section>
      <Footer open={open} />
    </>
  )
}
