import { projectTransitionDuration } from '../responsive'

function measureCard(slot) {
  const card = slot.firstElementChild
  return {
    card,
    bounds: card.getBoundingClientRect(),
    columns: getComputedStyle(card).gridTemplateColumns,
    slotHeight: slot.getBoundingClientRect().height,
  }
}

export function measureGallery(gallery) {
  return new Map(Array.from(gallery.children, (slot) => [slot, measureCard(slot)]))
}

export function animateGallery(gallery, previousCards) {
  const slides = []
  // Measure the committed grid before taking any cards out of its layout.
  const targetCards = measureGallery(gallery)
  const timing = { duration: projectTransitionDuration() * 1000, easing: 'ease-in-out', fill: 'backwards' }
  for (const [slot, current] of targetCards) {
    const previous = previousCards.get(slot)
    if (!previous) continue
    const x = previous.bounds.left - current.bounds.left
    const y = previous.bounds.top - current.bounds.top
    const widthChange = previous.bounds.width - current.bounds.width
    const heightChange = previous.bounds.height - current.bounds.height
    if ([x, y, widthChange, heightChange].every((delta) => Math.abs(delta) < 1)) continue

    // Reserve the final footprint while the card reflows at its animated size.
    slot.style.height = `${current.slotHeight}px`
    slot.classList.add('project-slot--sliding')
    const slide = slot.animate(
      [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }],
      timing,
    )
    const resize = current.card.animate([previous, current].map(({ bounds, columns }) => ({
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      gridTemplateColumns: columns,
    })), timing)

    function stop() {
      slide.onfinish = null
      slide.cancel()
      resize.cancel()
      slot.style.removeProperty('height')
      slot.classList.remove('project-slot--sliding')
    }
    slide.onfinish = stop
    slides.push(stop)
  }
  return slides
}
