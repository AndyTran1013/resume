import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { projectTransitionDuration, usePresentationLayout } from '../responsive'
import { routeTargets, sectionTop, visibleSectionPath } from './sectionGeometry'
import { useDetailNavigation, detailTrigger } from './useDetailNavigation'
import { usePresentationGestures } from './usePresentationGestures'
import { useSectionScroll } from './useSectionScroll'

export function useSectionNavigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const presentationLayout = usePresentationLayout()
  const { shellRef, navRef, transition, enterSection, cancelSectionScroll } = useSectionScroll()
  const { detailId, consumeDetailAction, openDetail, closeDetail } = useDetailNavigation(presentationLayout, cancelSectionScroll)
  const careerDetailVisible = presentationLayout && location.pathname === '/career' && Boolean(detailId)
  const previousRoute = useRef(null)
  const currentPath = useRef(location.pathname)
  const routePath = useRef(location.pathname)
  const pendingScrollRoute = useRef(null)

  const moveToSection = useCallback((path, { commit = false, ...options } = {}) => {
    if (!routeTargets[path]) return
    currentPath.current = path
    if (commit && routePath.current !== path) {
      pendingScrollRoute.current = { path }
      routePath.current = path
      navigate(path)
    }

    enterSection(routeTargets[path], {
      ...options,
      onStop: () => {
        const visiblePath = visibleSectionPath()
        currentPath.current = visiblePath
        if (visiblePath !== routePath.current) {
          pendingScrollRoute.current = { path: visiblePath }
          routePath.current = visiblePath
          navigate(visiblePath, { replace: true })
        }
      },
    })
  }, [enterSection, navigate])

  usePresentationGestures({ disabled: careerDetailVisible, currentPath, moveToSection, transition })

  useLayoutEffect(() => {
    const previous = previousRoute.current
    if (previous?.location.key === location.key && previous.presentationLayout === presentationLayout) return
    previousRoute.current = { location, detailId, presentationLayout }
    const path = location.pathname
    const scrollRoute = pendingScrollRoute.current
    const fromScroll = scrollRoute?.path === path
    pendingScrollRoute.current = null
    currentPath.current = path
    routePath.current = path

    const action = consumeDetailAction()

    if (detailId) {
      if (careerDetailVisible) {
        cancelSectionScroll()
        window.scrollTo({ top: 0, behavior: 'instant' })
      } else if ((path === '/projects' && presentationLayout) || path === '/about') {
        moveToSection(path, { instant: !action || path === '/about', focus: false, duration: projectTransitionDuration() })
      } else if (action) {
        cancelSectionScroll()
        // An earlier project closing can shift the clicked card up the compact gallery.
        const shift = action.trigger.getBoundingClientRect().top - action.top
        if (Math.abs(shift) >= 1) window.scrollBy({ top: shift, behavior: 'instant' })
      } else {
        moveToSection(path, { instant: true, focus: false, reveal: detailTrigger(path, detailId) })
      }

      if (action?.wasFocused && !careerDetailVisible) action.trigger.focus({ preventScroll: true })
      if (!action && previous && !careerDetailVisible) detailTrigger(path, detailId)?.focus({ preventScroll: true })
      return
    }

    if (previous?.detailId && previous.location.pathname === path) {
      const origin = previous.location.state?.detailOrigin
      const trigger = detailTrigger(path, origin?.id ?? previous.detailId, origin?.trigger)
      const scrollOffset = origin?.presentationLayout === presentationLayout ? origin.offset : undefined
      moveToSection(path, { instant: true, focus: !trigger, scrollOffset, reveal: scrollOffset === undefined ? trigger : null })
      trigger?.focus({ preventScroll: true })
    } else if (!fromScroll) {
      moveToSection(path, { instant: true, focus: Boolean(previous) })
    } else if (scrollRoute.offset !== undefined) {
      moveToSection(path, { instant: true, focus: false, scrollOffset: scrollRoute.offset })
    }
  }, [location, detailId, presentationLayout, careerDetailVisible, cancelSectionScroll, moveToSection, consumeDetailAction])

  useEffect(() => {
    let frame = null

    function handleScroll() {
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        if (transition.current?.active || careerDetailVisible) return
        const path = visibleSectionPath()
        if (path === currentPath.current) return
        if (detailId) {
          const bounds = document.getElementById(routeTargets[location.pathname]).getBoundingClientRect()
          const navHeight = navRef.current?.offsetHeight ?? 0
          // Keep the detail active while its controls can still be in view.
          if (bounds.bottom > navHeight + 44 && bounds.top < window.innerHeight - 44) return
        }
        currentPath.current = path
        pendingScrollRoute.current = { path, offset: detailId ? window.scrollY - sectionTop(path) : undefined }
        routePath.current = path
        // Preserve the detail and its matching overview when scrolling into another section.
        navigate(path, { replace: !detailId && !location.state?.detailReturnPoint })
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [navigate, careerDetailVisible, detailId, location.pathname, location.state, navRef, transition])

  function handleRouteNavigation(event, path) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (path === location.pathname && detailId) closeDetail()
    else moveToSection(path, { commit: true })
  }

  function skipToContent(event) {
    event.preventDefault()
    if (!careerDetailVisible) moveToSection(currentPath.current, { instant: true })
  }

  return {
    shellRef,
    navRef,
    path: location.pathname,
    targetId: routeTargets[location.pathname],
    detailId,
    presentationLayout,
    careerDetailVisible,
    handleRouteNavigation,
    skipToContent,
    openDetail,
    closeDetail,
  }
}
