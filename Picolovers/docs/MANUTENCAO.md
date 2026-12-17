# Manutenção

## Estrutura

- `main.jsx`: estado do tema, carrinho, diálogos e inicialização.
- `components/Hero.jsx`: transições e seleção de sabores.
- `components/Catalogue.jsx`: catálogo e navegação por gestos.
- `components/IceCreamBuilder.jsx`: opções do sorvete e preço.
- `components/ShoppingCart.jsx`: quantidades, total e mensagem de pedido.
- `components/Sections.jsx`: ordem das seções e integração com o rodapé.
- `config/data.js`: catálogo, dados comerciais e persistência.

Os valores monetários são mantidos em centavos. Os dados persistidos no navegador continuam no formato original (`pico.cart` e `pico.flavor`). A montagem usa as mesmas propriedades de produto, incluindo `id`, `balls`, `cup`, `sauce` e `extra`.

## Revisão para publicação

A revisão reorganizou componentes e nomes de variáveis, sem alterar recursos visuais, regras de compra ou identidade visual. A formatação foi conferida com Prettier. Os arquivos de produção e as dependências são gerados localmente e não fazem parte do repositório.

Os testes de navegador estão no diretório `tests`. Execute a suíte após instalar as dependências para confirmar a versão reorganizada. O build não pôde ser executado no ambiente da revisão: a instalação incluída no ZIP anterior era específica para Windows, sem o módulo nativo Linux do Rolldown.
