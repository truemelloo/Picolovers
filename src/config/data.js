// Configuração comercial, catálogo, temas e persistência local.

export const shop = {
  whatsapp: '', // Somente dígitos com DDI e DDD
  email: '',
  instagram: '',
  tiktok: '',
  address: '',
  hours: 'Terça a domingo, das 12h às 20h',
}

const recipes = [
  [
    'morango',
    'Morango',
    'E94B78',
    'A62D50',
    'FFE4EC',
    '780f34',
    'ff829f',
    'cc1849',
    'Morangos frescos, sorvete cremoso e uma calda artesanal de fruta de verdade.',
    1600,
    -7,
    1.05,
  ],
  [
    'manga',
    'Manga',
    'FFAD24',
    'C87812',
    'FFF1D2',
    '64310a',
    'ffc04d',
    'a34307',
    'Manga madura batida até virar creme, com uma calda dourada de manga.',
    1500,
    8,
    1.18,
  ],
  [
    'maracuja',
    'Maracujá',
    'F4C430',
    'B68B14',
    'FFF8D6',
    '583307',
    'ffd950',
    '904506',
    'Creme de maracujá com calda azedinha e o crocante das sementes.',
    1600,
    -9,
    1.1,
  ],
  [
    'mirtilo',
    'Mirtilo',
    '7161C5',
    '40317D',
    'EEEAFF',
    '2c175a',
    'a593ee',
    '4c279e',
    'Mirtilos em dois tempos. No sorvete aveludado e na geleia feita em fogo baixo.',
    1800,
    6,
    0.83,
  ],
  [
    'limao',
    'Limão',
    '9ACD32',
    '527A18',
    'F2FFD9',
    '28440b',
    'bee769',
    '3c6411',
    'Limão espremido na hora, raspinhas da casca e um toque de creme.',
    1400,
    -5,
    0.96,
  ],
  [
    'coco',
    'Coco',
    'E5D4B9',
    '856A48',
    'FFF9EF',
    '4d3018',
    'e8cfad',
    '704127',
    'Leite de coco, coco fresco ralado e uma calda delicada que derrete na boca.',
    1500,
    7,
    1.04,
  ],
  [
    'pitaya',
    'Pitaya',
    'E83292',
    'A81960',
    'FFE3F3',
    '740b43',
    'ff78bd',
    'ad0b60',
    'A cor intensa da pitaya vermelha em um creme leve, com sementinhas da fruta.',
    1800,
    -6,
    0.94,
  ],
  [
    'abacaxi',
    'Abacaxi',
    'F5D547',
    'B89A17',
    'FFF9D5',
    '593504',
    'ffdf67',
    '8f4309',
    'Abacaxi dourado na panela e calda da própria fruta, entre o doce e o cítrico.',
    1500,
    9,
    1.2,
  ],
  [
    'melancia',
    'Melancia',
    'F45B69',
    'BD3445',
    'FFE5E8',
    '6d1325',
    'ff9294',
    'bd1d40',
    'Melancia bem gelada com gotas de limão e uma calda de verão.',
    1500,
    -8,
    1.01,
  ],
  [
    'framboesa',
    'Framboesa',
    'C9184A',
    '800F2F',
    'FFDDE7',
    '4b0722',
    'ee5172',
    '990531',
    'Framboesas maduras e uma calda rubi com pedacinhos de fruta.',
    1800,
    5,
    0.91,
  ],
]

export const flavors = recipes.map(
  (
    [
      id,
      name,
      primary,
      secondary,
      background,
      textColor,
      accent,
      cta,
      description,
      price,
      tilt,
      light,
    ],
    index,
  ) => ({
    id,
    name,
    description,
    price,
    tilt,
    light,
    index,
    cone: '/cones/' + id + '.webp',
    map: '/maps/' + id + '.webp',
    scene: '/scenes/' + id + '.webp',
    fruit: '/fruit/' + id,
    theme: {
      primary: '#' + primary,
      secondary: '#' + secondary,
      background: '#' + background,
      text: '#' + textColor,
      accent: '#' + accent,
      cta: '#' + cta,
      'cta-text': '#fff8e8',
      surface: '#fffaf1',
      shadow: '#' + secondary + '40',
    },
  }),
)
export const money = (value) =>
  (value / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('pico.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('pico.' + key, JSON.stringify(value))
  } catch {}
}
export const indexOf = (i) => (i + flavors.length) % flavors.length
export const pad = (n) => String(n).padStart(2, '0')
export const navigation = [
  ['inicio', 'Início'],
  ['sabores', 'Sabores'],
  ['historia', 'Nossa história'],
  ['montar', 'Monte seu sorvete'],
  ['contato', 'Contato'],
]
export function applyTheme(flavor) {
  const root = document.documentElement
  for (const [key, value] of Object.entries(flavor.theme))
    root.style.setProperty('--flavor-' + key, value)
  const pointer =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26"><path stroke="#fff4db" stroke-width="1.6" fill="' +
    flavor.theme.cta +
    '" d="M3 2Q1 1 1 4L5 23Q6 25 8 22L12 15L20 13Q23 12 20 10Z"/></svg>'
  root.style.setProperty(
    '--cursor',
    'url("data:image/svg+xml,' + encodeURIComponent(pointer) + '") 1 1, auto',
  )
  document.querySelector('meta[name=theme-color]').content = flavor.theme.primary
}
