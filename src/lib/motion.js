// Utilitários de animação e preferências de movimento.

// Shared preferences for CSS, Web Animations and the lighting pass.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const lite =
  (navigator.hardwareConcurrency || 4) <= 2 ||
  (navigator.deviceMemory || 8) <= 2 ||
  Boolean(navigator.connection?.saveData)
document.documentElement.classList.toggle('lite', lite)
export const easeOut = 'cubic-bezier(.2,.78,.22,1)'
export function play(node, frames, duration, easing = easeOut) {
  if (!node || reduced.matches || !node.animate) return
  return node.animate(frames, { duration, easing })
}

// Fly the actual composition, including the selected vessel and toppings.
// The order is committed before this effect runs.
export function fly(source, finish) {
  const bag = document.querySelector('.bag')
  if (!source || !bag || reduced.matches || !source.animate) {
    finish()
    return
  }
  const box = source.getBoundingClientRect()
  const target = bag.getBoundingClientRect()
  const width = source.offsetWidth,
    height = source.offsetHeight
  const x = Math.min(innerWidth - 48, Math.max(48, box.x + box.width / 2))
  const y = Math.min(innerHeight - 60, Math.max(70, box.y + box.height / 2))
  const dx = target.x + target.width / 2 - x,
    dy = target.y + target.height / 2 - y
  const layer = document.createElement('div')
  layer.className = 'flight'
  layer.ariaHidden = 'true'
  Object.assign(layer.style, {
    left: x - width / 2 + 'px',
    top: y - height / 2 + 'px',
    width: width + 'px',
    height: height + 'px',
  })
  const copy = source.cloneNode(true)
  layer.append(copy)
  document.body.append(layer)
  const mini = Math.min(0.72, 110 / height)
  const flight = play(
    layer,
    [
      { opacity: 0.35, transform: 'scale(.85)' },
      {
        opacity: 1,
        transform:
          'translate(' +
          dx * 0.13 +
          'px,' +
          (dy * 0.35 - 48) +
          'px) scale(' +
          mini +
          ') rotate(-13deg)',
        offset: 0.37,
      },
      {
        opacity: 1,
        transform:
          'translate(' +
          dx * 0.8 +
          'px,' +
          (dy * 0.92 - 12) +
          'px) scale(' +
          mini * 0.57 +
          ') rotate(13deg)',
        offset: 0.82,
      },
      { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04)' },
    ],
    575,
    'cubic-bezier(.29,.04,.38,1)',
  )
  let timer
  flight.onfinish = () => {
    layer.remove()
    play(
      bag,
      [
        { transform: 'none' },
        { transform: 'translateY(-4px) rotate(-9deg) scale(1.26)' },
        { transform: 'none' },
      ],
      310,
    )
    play(bag.querySelector('i'), [{ scale: 0.7 }, { scale: 1.32 }, { scale: 1 }], 265)
    timer = setTimeout(finish, 125)
  }
  return () => {
    clearTimeout(timer)
    flight.cancel()
    layer.remove()
  }
}
