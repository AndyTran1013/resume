import { useEffect, useRef } from 'react'
import { presentationMediaQuery } from '../responsive'
import { siteRoutes } from '../siteRoutes'
import { routeTargets, sectionTop } from './sectionGeometry'

const gestureThreshold = 88
const gestureGapMs = 220
const momentumQuietMs = 170

function wheelPixels(event) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 16
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * window.innerHeight
  return event.deltaY
}

export function usePresentationGestures({ disabled, currentPath, moveToSection, transition }) {
  const releasedScroll = useRef(null)
  const lastWheelAt = useRef(-Infinity)
  const gesture = useRef({ direction: 0, amount: 0, lastAt: -Infinity })

  useEffect(() => {
    const media = window.matchMedia(presentationMediaQuery)

    function moveWithinSection(delta, keyboard = false) {
      const path = currentPath.current
      const section = document.getElementById(routeTargets[path])
      if (!section) return
      const top = sectionTop(path)
      const lastViewTop = Math.max(top, top + section.getBoundingClientRect().height - window.innerHeight)
      const direction = Math.sign(delta)
      const current = window.scrollY
      const edge = direction > 0 ? lastViewTop : top

      if ((direction > 0 && current < edge - 1) || (direction < 0 && current > edge + 1)) {
        window.scrollTo({ top: Math.max(top, Math.min(lastViewTop, current + delta)), behavior: 'instant' })
        gesture.current = { direction: 0, amount: 0, lastAt: -Infinity }
        return
      }

      const index = siteRoutes.findIndex((route) => route.path === path)
      const next = siteRoutes[index + direction]
      if (!next) return
      if (keyboard) {
        moveToSection(next.path, { commit: true, landing: direction < 0 ? 'end' : 'start' })
        return
      }
      const now = performance.now()
      const prior = gesture.current
      const continuing = prior.scroll === transition.current
        && prior.direction === direction
        && now - prior.lastAt <= gestureGapMs
      const amount = Math.abs(delta) + (continuing ? prior.amount : 0)
      gesture.current = { direction, amount, lastAt: now, scroll: transition.current }
      if (amount >= gestureThreshold) moveToSection(next.path, { commit: true, landing: direction < 0 ? 'end' : 'start' })
    }

    function handleWheel(event) {
      if (!media.matches || disabled || event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const delta = wheelPixels(event)
      if (!delta) return
      event.preventDefault()
      const now = performance.now()
      const elapsed = now - lastWheelAt.current
      lastWheelAt.current = now
      const scroll = transition.current
      if (scroll?.active) return

      // Ignore the tail of a trackpad gesture until the first quiet gap.
      if (scroll?.presentation && scroll !== releasedScroll.current && elapsed < momentumQuietMs) return
      releasedScroll.current = scroll
      moveWithinSection(delta)
    }

    function handleKey(event) {
      if (!media.matches || disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], [role="tab"]')) return
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, [role="button"]')) return
      const direction = event.key === 'PageDown' || event.key === 'ArrowDown' || event.key === ' ' && !event.shiftKey ? 1
        : event.key === 'PageUp' || event.key === 'ArrowUp' || event.key === ' ' && event.shiftKey ? -1 : 0
      if (!direction) return
      event.preventDefault()
      if (transition.current?.active) return
      const distance = event.key.startsWith('Arrow') ? 48 : window.innerHeight * 0.8
      moveWithinSection(direction * distance, true)
    }

    function handleLayoutChange() {
      if (media.matches) return
      if (transition.current?.active) moveToSection(currentPath.current, { instant: true, focus: false })
      else releasedScroll.current = transition.current
    }

    media.addEventListener('change', handleLayoutChange)
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKey)
    return () => {
      media.removeEventListener('change', handleLayoutChange)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('keydown', handleKey)
    }
  }, [disabled, moveToSection, currentPath, transition])
}
