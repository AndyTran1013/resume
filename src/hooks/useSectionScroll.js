import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { scrollWindowTo } from '../utils/scrollWindowTo'
import { sectionScrollDuration, usesPresentationControls } from '../responsive'

export function useSectionScroll() {
  const shellRef = useRef(null)
  const navRef = useRef(null)
  const transition = useRef(null)

  const cancelSectionScroll = useCallback(() => {
    const previous = transition.current
    transition.current = null
    previous?.stop()
  }, [])

  const enterSection = useCallback((targetId, {
    instant = false,
    focus = true,
    landing = 'start',
    duration = sectionScrollDuration(),
    reveal,
    scrollOffset,
    onStop,
  } = {}) => {
    const target = document.getElementById(targetId)
    if (!target) return

    const startingFocus = document.activeElement
    const destination = () => {
      if (reveal) {
        const slot = reveal.closest('.project-slot')
        // Desktop project slides transform the slot; use its untransformed layout position.
        const top = slot?.offsetParent
          ? slot.offsetParent.getBoundingClientRect().top + slot.offsetTop
          : reveal.getBoundingClientRect().top
        const inset = (navRef.current?.offsetHeight ?? 0) + 12
        return top >= inset && top <= window.innerHeight - 44 ? window.scrollY : window.scrollY + top - inset
      }
      const bounds = target.getBoundingClientRect()
      return bounds.top + window.scrollY + (scrollOffset ?? (landing === 'end' ? Math.max(0, bounds.height - window.innerHeight) : 0))
    }
    cancelSectionScroll()
    // A replacement scroll must ignore the cancelled animation's completion callbacks.
    const current = { active: true, presentation: usesPresentationControls() }
    transition.current = current
    current.stop = scrollWindowTo(destination, {
      instant,
      duration,
      ease: 'easeInOut',
      interruptOnInput: !current.presentation,
      onComplete: () => {
        if (transition.current !== current) return
        current.active = false
        if (focus && document.activeElement === startingFocus) target.focus({ preventScroll: true })
      },
      onStop: () => {
        if (transition.current !== current) return
        transition.current = null
        onStop?.()
      },
    })
  }, [cancelSectionScroll])

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      cancelSectionScroll()
      window.history.scrollRestoration = previousRestoration
    }
  }, [cancelSectionScroll])

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const updateHeight = () => shellRef.current?.style.setProperty('--site-nav-height', `${nav.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(updateHeight)
    observer.observe(nav)
    updateHeight()
    return () => observer.disconnect()
  }, [])

  return { shellRef, navRef, transition, enterSection, cancelSectionScroll }
}
