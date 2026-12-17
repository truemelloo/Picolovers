// Pré-carregamento e preparação das imagens.

// Keep each decoded image available until its whole scene can be committed.
const cache = new Map()
export function prepare(src) {
  if (cache.has(src)) return cache.get(src).promise
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  const entry = { image, ready: false }
  entry.promise = image
    .decode()
    .then(() => {
      entry.ready = true
      return image
    })
    .catch((error) => {
      cache.delete(src)
      throw error
    })
  cache.set(src, entry)
  return entry.promise
}
export const prepared = (urls) => urls.every((src) => cache.get(src)?.ready)
export const preload = (urls) => Promise.all(urls.map(prepare))
export function sceneAssets(f) {
  return [
    f.cone,
    f.map,
    f.scene,
    f.fruit + '0.webp',
    f.fruit + '1.webp',
    ...(f.index === 0 ? ['/fruit/morango2.webp'] : []),
  ]
}
