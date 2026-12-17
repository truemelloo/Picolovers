<div align="center">

<img src="public/brand/picolovers.png" alt="Logo Picolovers" width="210">

# 🍦 PICOLOVERS

### A felicidade tem sabor.

**Site interativo para sorveterias, com catálogo de sabores, montagem personalizada de sorvetes e pedidos pelo WhatsApp.**

Projeto autoral · **MELLO DEV — 2026**

**[🍨 ACESSAR SITE](https://picolovers.vercel.app/)** · **[💼 Disponível para venda](#-disponível-para-venda)** · **[Tecnologias](#-tecnologias)**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Versão](https://img.shields.io/badge/Versão-1.2-FF62B5?style=flat-square)

</div>

---

## 🍨 Sobre o projeto

Criei a Picolovers como uma sorveteria fictícia para explorar design, animações e desenvolvimento front-end em um site comercial. A ideia era fugir de um cardápio estático: o visitante pode escolher os sabores, montar o próprio sorvete e preparar um pedido.

A identidade combina azul, rosa e creme, com um tema visual diferente para cada fruta.

## ▶️ Demonstração

Experimente a Picolovers online: **[https://picolovers.vercel.app/](https://picolovers.vercel.app/)**.

[![Acessar demonstração](https://img.shields.io/badge/Acessar_demonstração-FF62B5?style=for-the-badge&logo=vercel&logoColor=white)](https://picolovers.vercel.app/)

<div align="center">
<img src="docs/capturas/desktop/morango.png" alt="Tela inicial da Picolovers" width="900">
<img src="docs/capturas/desktop/copo.png" alt="Montador de sorvetes" width="49%">
<img src="docs/capturas/desktop/pedido.png" alt="Resumo do pedido" width="49%">

### 📱 Versão mobile

<img src="docs/capturas/mobile/morango.png" alt="Início no celular" width="31%">
<img src="docs/capturas/mobile/bola-3.png" alt="Montador de casquinha no celular" width="31%">
<img src="docs/capturas/mobile/pedido.png" alt="Pedido no celular" width="31%">
</div>

## 💼 Disponível para venda

**A Picolovers é um projeto disponível para adaptação comercial para sorveterias e gelaterias.**

Posso personalizar o site com a identidade da sua marca, cardápio, fotos, preços, contatos e WhatsApp. A entrega, hospedagem, suporte e valor são combinados conforme a necessidade de cada estabelecimento.

**Interessado?** Entre em contato pelo [Instagram @truemelloo](https://www.instagram.com/truemelloo/) ou [LinkedIn](https://www.linkedin.com/in/anaclarasouzamello/).

## ✨ Funcionalidades

- Catálogo interativo com 10 sabores e temas de cores.
- Montador de sorvete em copo ou casquinha, com bolas, caldas e complementos.
- Sacola de compras com quantidades e total calculado automaticamente.
- Prévia de pedido e envio pelo WhatsApp após configuração.
- Abertura animada, efeitos WebGL, transições e animações de rolagem.
- Layout responsivo, incluindo suporte à preferência de movimento reduzido.
- Persistência local do carrinho e do tema selecionado.

O projeto funciona sem backend. Os preços e dados comerciais são demonstrativos. Não inclui pagamento online, estoque, frete ou confirmação automática de pedidos.

## 🖥️ Executar localmente

Requisitos: **Node.js 22.12+** e npm.

Abra a pasta do projeto (onde está o `package.json`) e execute:

```bash
npm ci
npm run dev
```

Abra o endereço indicado no terminal, normalmente http://localhost:5173.

Se o PowerShell bloquear scripts no Windows, use `npm.cmd ci` e `npm.cmd run dev`.

### Publicação

```bash
npm run build
npm run preview
```

Para publicar na Vercel, importe o repositório, escolha Vite e mantenha `npm run build` como comando de compilação e `dist` como saída. A pasta `dist` é gerada pelo build, por isso não está no repositório.

## 🛠️ Tecnologias

- **React + JavaScript** — componentes e lógica da aplicação.
- **Vite** — desenvolvimento e build.
- **CSS, SVG e Web Animations API** — interface e animações.
- **WebGL / GLSL** — efeitos de luz e relevo dos produtos.
- **Lucide React e Fontsource** — ícones e tipografia.
- **Playwright e Prettier** — testes e formatação.

## 📂 Organização do projeto

```text
Picolovers/
├── index.html
├── src/
│   ├── main.jsx
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Hero.jsx
│   │   ├── Catalogue.jsx
│   │   ├── IceCreamBuilder.jsx
│   │   ├── ShoppingCart.jsx
│   │   ├── Assembly.jsx
│   │   ├── Sections.jsx
│   │   ├── Footer.jsx
│   │   └── ...                 # Mascote, modal e componentes auxiliares
│   ├── config/data.js          # Catálogo, preços, temas e dados comerciais
│   ├── lib/                    # Imagens, movimento e renderização
│   └── styles/                 # CSS por área
├── public/                     # Recursos visuais
├── tests/                      # Testes automatizados
├── docs/                       # Capturas, notas e licenças
├── package.json
└── README.md
```

## ⚙️ Configuração

Altere o objeto `shop` em [`src/config/data.js`](src/config/data.js) para cadastrar o WhatsApp (DDI + DDD + número, somente dígitos), redes sociais, endereço e horário. O catálogo e os preços também ficam nesse arquivo.

Enquanto o WhatsApp estiver vazio, é possível simular e copiar o pedido sem enviar mensagens reais.

## 🧪 Testes e formatação

```bash
npm run build
npx playwright install chromium
npm test
npm run format:check
```

A suíte Playwright cobre o site original. Consulte [as notas de manutenção](docs/MANUTENCAO.md) para os limites da revisão atual.

## 👩‍💻 Autoria

**Ana Clara de Souza Mello — Mello Dev**

Desenvolvi o projeto com apoio de ferramentas de IA para implementação e criação visual, sob minha direção criativa e técnica.

<div align="center">

[![GitHub](https://img.shields.io/badge/GitHub-truemelloo-181717?style=for-the-badge&logo=github)](https://github.com/truemelloo)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Mello-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/anaclarasouzamello/)
[![Instagram](https://img.shields.io/badge/Instagram-@truemelloo-E4405F?style=for-the-badge&logo=instagram)](https://www.instagram.com/truemelloo/)

</div>

## ⚖️ Direitos e uso

A Picolovers é uma marca fictícia. O projeto não oferece uma licença aberta de redistribuição ou revenda; condições de uso do código e dos recursos próprios são negociadas com a desenvolvedora. Bibliotecas e fontes de terceiros mantêm suas licenças, disponíveis em [docs/licencas](docs/licencas/). Revise os direitos dos recursos visuais antes do uso comercial.

---

<div align="center">

**PICOLOVERS — A felicidade tem sabor. 🍦**

</div>
