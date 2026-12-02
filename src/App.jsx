import './App.css'
import CareerCard from './components/CareerCard'
import CareerPresentation from './components/CareerPresentation'
import AboutChapters from './components/AboutChapters'
import ProjectGallery from './components/ProjectGallery'
import SiteNav from './components/SiteNav'
import {careerRoles} from './data/career'
import { careerCompanies } from './data/careerCompanies'
import { aboutChapters } from './data/aboutChapters'
import { projects } from './data/projects'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { scrollWindowTo } from './utils/scrollWindowTo'
import { siteRoutes } from './siteRoutes'
import { presentationMediaQuery, projectTransitionDuration, sectionScrollDuration, usePresentationLayout, usesPresentationControls } from './responsive'

const routeTargets = Object.fromEntries(siteRoutes.map(({ path, targetId }) => [path, targetId]))
const detailIds = {
  '/career': new Set([...careerRoles.map(({ id }) => id), ...careerCompanies.map(({ name }) => name)]),
  '/projects': new Set(projects.map(({ id }) => id)),
  '/about': new Set(aboutChapters.map(({ id }) => id)),
}
const gestureThreshold = 88
const gestureGapMs = 220
const momentumQuietMs = 170

function sectionTop(path) {
  const section = document.getElementById(routeTargets[path])
  return section ? section.getBoundingClientRect().top + window.scrollY : window.scrollY
}

function detailTrigger(path, id, preferred) {
  const companyRole = path === '/career' && careerRoles.find((role) => role.id === id || role.company === id)
  const fallback = path === '/career' ? [`role-${companyRole?.id}`, `company-${companyRole?.company}`]
    : path === '/about' ? ['chapter'] : [id]
  const triggers = Array.from(document.getElementById(routeTargets[path]).querySelectorAll('[data-detail-trigger]'))
  for (const key of [preferred, ...fallback]) {
    const trigger = triggers.find((element) => element.dataset.detailTrigger === key && element.getClientRects().length)
    if (trigger) return trigger
  }
  return null
}

function detailLocation(location, id) {
  const query = new URLSearchParams(location.search)
  if (id) query.set('detail', id)
  else query.delete('detail')
  const search = query.toString()
  return { pathname: location.pathname, search: search ? `?${search}` : '', hash: location.hash }
}

function wheelPixels(event) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 16
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * window.innerHeight
  return event.deltaY
}

function visibleSectionPath() {
  const threshold = window.scrollY + window.innerHeight * 0.35
  let currentPath = siteRoutes[0].path
  for (const { path, targetId } of siteRoutes) {
    const section = document.getElementById(targetId)
    if (section && section.getBoundingClientRect().top + window.scrollY <= threshold) currentPath = path
  }
  return currentPath
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const requestedDetail = new URLSearchParams(location.search).get('detail')
  const detailId = detailIds[location.pathname]?.has(requestedDetail) ? requestedDetail : null
  const presentationLayout = usePresentationLayout()
  const careerDetail = location.pathname === '/career' ? detailId : null
  const careerDetailVisible = presentationLayout && Boolean(careerDetail)
  const compactRoleId = careerRoles.find((role) => role.id === careerDetail || role.company === careerDetail)?.id
  const expandedProjectId = location.pathname === '/projects' ? detailId : null
  const chapterId = location.pathname === '/about' ? detailId : null
  const detailAction = useRef(null)
  const closingDetail = useRef(null)
  const previousRoute = useRef(null)
  const shellRef = useRef(null)
  const navRef = useRef(null)
  const stopSectionScroll = useRef(null)
  const currentPath = useRef(location.pathname)
  const routePath = useRef(location.pathname)
  const pendingScrollRoute = useRef(null)
  const programmaticScroll = useRef(false)
  const sectionScrollId = useRef(0)
  const transitionId = useRef(0)
  const transitioning = useRef(false)
  const wheelLocked = useRef(false)
  const lastWheelAt = useRef(-Infinity)
  const quietTimer = useRef(null)
  const gesture = useRef({ direction: 0, amount: 0, lastAt: -Infinity })

  const cancelSectionScroll = useCallback(() => {
    sectionScrollId.current += 1
    stopSectionScroll.current?.()
    programmaticScroll.current = false
    transitioning.current = false
    wheelLocked.current = false
  }, [])

  const enterSection = useCallback((targetId, { instant = false, focus = true, landing = 'start', duration = sectionScrollDuration(), reveal, scrollOffset, onComplete, onStop } = {}) => {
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
    const scrollId = ++sectionScrollId.current
    stopSectionScroll.current?.()
    programmaticScroll.current = true
    stopSectionScroll.current = scrollWindowTo(destination, {
      instant,
      duration,
      ease: 'easeInOut',
      interruptOnInput: !usesPresentationControls(),
      onComplete: () => {
        if (scrollId !== sectionScrollId.current) return
        programmaticScroll.current = false
        if (focus && document.activeElement === startingFocus) target.focus({ preventScroll: true })
        onComplete?.()
      },
      onStop: () => {
        if (scrollId === sectionScrollId.current) {
          programmaticScroll.current = false
          onStop?.()
        }
      },
    })
  }, [])

  const releaseWhenQuiet = useCallback(() => {
    window.clearTimeout(quietTimer.current)
    if (transitioning.current) return
    const remaining = momentumQuietMs - (performance.now() - lastWheelAt.current)
    if (remaining <= 0) {
      wheelLocked.current = false
      return
    }
    quietTimer.current = window.setTimeout(() => {
      if (!transitioning.current && performance.now() - lastWheelAt.current >= momentumQuietMs) {
        wheelLocked.current = false
      }
    }, remaining)
  }, [])

  const moveToSection = useCallback((path, { commit = false, instant = false, focus = true, landing = 'start', duration, reveal, scrollOffset } = {}) => {
    if (!routeTargets[path]) return
    const presentationMode = usesPresentationControls()
    const shouldCommit = commit && routePath.current !== path
    const id = ++transitionId.current
    transitioning.current = true
    wheelLocked.current = presentationMode
    gesture.current = { direction: 0, amount: 0, lastAt: -Infinity }
    currentPath.current = path

    if (shouldCommit) {
      pendingScrollRoute.current = { path }
      routePath.current = path
      navigate(path)
    }

    enterSection(routeTargets[path], {
      instant,
      focus,
      landing,
      duration,
      reveal,
      scrollOffset,
      onComplete: () => {
        if (id !== transitionId.current) return
        transitioning.current = false
        if (presentationMode) releaseWhenQuiet()
        else wheelLocked.current = false
      },
      onStop: () => {
        if (id !== transitionId.current) return
        transitioning.current = false
        wheelLocked.current = false
        const visiblePath = visibleSectionPath()
        currentPath.current = visiblePath
        if (visiblePath !== routePath.current) {
          pendingScrollRoute.current = { path: visiblePath }
          routePath.current = visiblePath
          navigate(visiblePath, { replace: true })
        }
      },
    })
  }, [enterSection, navigate, releaseWhenQuiet])

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      cancelSectionScroll()
      window.clearTimeout(quietTimer.current)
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

  useLayoutEffect(() => {
    const previous = previousRoute.current
    if (previous?.location.key === location.key && previous.presentationLayout === presentationLayout) return
    previousRoute.current = { location, detailId, presentationLayout }
    if (previous?.location.key !== location.key) closingDetail.current = null
    const path = location.pathname
    const scrollRoute = pendingScrollRoute.current
    const fromScroll = scrollRoute?.path === path
    pendingScrollRoute.current = null
    currentPath.current = path
    routePath.current = path

    const action = detailAction.current
    detailAction.current = null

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
  }, [location, detailId, presentationLayout, careerDetailVisible, cancelSectionScroll, moveToSection])

  useEffect(() => {
    let frame = null

    function handleScroll() {
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        if (programmaticScroll.current || transitioning.current || careerDetailVisible) return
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
  }, [navigate, careerDetailVisible, detailId, location.pathname, location.state])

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
      const amount = prior.direction !== direction || now - prior.lastAt > gestureGapMs ? Math.abs(delta) : prior.amount + Math.abs(delta)
      gesture.current = { direction, amount, lastAt: now }
      if (amount >= gestureThreshold) moveToSection(next.path, { commit: true, landing: direction < 0 ? 'end' : 'start' })
    }

    function handleWheel(event) {
      if (!media.matches || careerDetailVisible || event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const delta = wheelPixels(event)
      if (!delta) return
      event.preventDefault()
      lastWheelAt.current = performance.now()
      if (wheelLocked.current) {
        if (!transitioning.current) releaseWhenQuiet()
        return
      }
      moveWithinSection(delta)
    }

    function handleKey(event) {
      if (!media.matches || careerDetailVisible || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], [role="tab"]')) return
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, [role="button"]')) return
      const direction = event.key === 'PageDown' || event.key === 'ArrowDown' || event.key === ' ' && !event.shiftKey ? 1
        : event.key === 'PageUp' || event.key === 'ArrowUp' || event.key === ' ' && event.shiftKey ? -1 : 0
      if (!direction) return
      event.preventDefault()
      if (transitioning.current) return
      const distance = event.key.startsWith('Arrow') ? 48 : window.innerHeight * 0.8
      moveWithinSection(direction * distance, true)
    }

    function handleLayoutChange() {
      if (media.matches) return
      if (transitioning.current) moveToSection(currentPath.current, { instant: true, focus: false })
      else wheelLocked.current = false
    }

    media.addEventListener('change', handleLayoutChange)
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKey)
    return () => {
      media.removeEventListener('change', handleLayoutChange)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('keydown', handleKey)
    }
  }, [careerDetailVisible, moveToSection, releaseWhenQuiet])

  const closeDetail = useCallback(() => {
    if (!detailId || closingDetail.current === location.key) return
    closingDetail.current = location.key
    if (location.state?.detailOrigin) navigate(-1)
    else navigate(detailLocation(location, null), { replace: true })
  }, [detailId, location, navigate])

  useEffect(() => {
    if (!detailId) return undefined
    function handleEscape(event) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      closeDetail()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [detailId, closeDetail])

  function handleRouteNavigation(event, path) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (path === location.pathname && detailId) closeDetail()
    else moveToSection(path, { commit: true })
  }

  function openDetail(path, id, trigger) {
    if (closingDetail.current === location.key) return
    const sameSection = path === location.pathname
    const switching = sameSection && Boolean(detailId)
    if (switching && detailId === id) {
      closeDetail()
      return
    }

    cancelSectionScroll()
    const sectionLocation = sameSection ? location : { pathname: path }
    const state = switching ? location.state : {
      detailOrigin: {
        id,
        trigger: trigger.dataset.detailTrigger,
        offset: window.scrollY - sectionTop(path),
        presentationLayout,
      },
    }
    if (!switching) {
      // A marked overview survives scroll-driven navigation and stays behind its detail.
      navigate(detailLocation(sectionLocation, null), { replace: sameSection, state: { detailReturnPoint: true } })
    }
    detailAction.current = { trigger, top: trigger.getBoundingClientRect().top, wasFocused: document.activeElement === trigger }
    navigate(detailLocation(sectionLocation, id), { replace: switching, state })
  }

  function skipToContent(event) {
    event.preventDefault()
    if (!careerDetailVisible) moveToSection(currentPath.current, { instant: true })
  }

  return (
    <div ref={shellRef} className={`site-shell site-shell--career-presentation${careerDetailVisible ? ' site-shell--career-detail' : ''}`}>
      <a className="skip-link" href={`#${routeTargets[location.pathname]}`} hidden={careerDetailVisible} onClick={skipToContent}>Skip to content</a>
      <SiteNav ref={navRef} onNavigate={handleRouteNavigation} hidden={careerDetailVisible} />
      <main className="site-main">
        <section id="center" tabIndex={-1} aria-labelledby="home-title">
          <div className="home-art" aria-hidden="true">
            <span className="home-orbit home-orbit--blue"><span /><span /></span>
            <span className="home-orbit home-orbit--rose"><span /><span /></span>
            <span className="home-orbit home-orbit--yellow"><span /><span /></span>
            <svg viewBox="0 0 1000 500" preserveAspectRatio="none">
              <path d="M 40 350 C 210 120 360 430 535 240 S 790 55 965 185" />
            </svg>
            <span className="home-star decorative-star" />
            <span className="home-spark">✧</span>
          </div>

          <div className="intro">
            <p className="intro-eyebrow">Finance · Risk · Analytics</p>
            <h1 id="home-title">Andy Tran</h1>
            <p className="intro-lede">
              Risk and analytics professional with experience in banking, lending strategy, and data-driven decision-making.
            </p>
            <p>Interested in the intersection of finance, data, and technology.</p>
            <Link className="explore-link" to="/career" onClick={(event) => handleRouteNavigation(event, '/career')}>
              Explore my career
            </Link>
          </div>
        </section>

        <section
          id="career-heading"
          className={`career career--career-presentation${careerDetailVisible ? ' career--detail' : ''}`}
          tabIndex={-1}
          aria-label="Career"
        >
          <CareerPresentation
            roles={careerRoles}
            selectedId={careerDetailVisible ? careerDetail : null}
            onOpen={(id, trigger) => openDetail('/career', id, trigger)}
            onClose={closeDetail}
          />

          <header className="compact-career-intro"><h2>Career</h2></header>
          <ol className="career-timeline" role="list">
            {careerRoles.map((role) => {
              const company = careerCompanies.find(({ name }) => name === role.company)
              const colours = company && { '--company-tint': company.tint, '--company-ring': company.ring }
              return (
                <li className="timeline-item" key={role.id} style={colours}>
                  <CareerCard
                    role={role}
                    logo={company?.asset}
                    isExpanded={!presentationLayout && compactRoleId === role.id}
                    onToggle={(event) => {
                      if (compactRoleId === role.id) closeDetail()
                      else openDetail('/career', role.id, event.currentTarget)
                    }}
                  />
                </li>
              )
            })}
          </ol>
        </section>

        <section id="projects" className="projects-page" tabIndex={-1} aria-label="Projects">
          <ProjectGallery
            expandedProjectId={expandedProjectId}
            onToggleProject={(id, trigger) => openDetail('/projects', id, trigger)}
            presentationLayout={presentationLayout}
            routeActive={location.pathname === '/projects'}
          />
        </section>

        <section id="about" className="about-page" tabIndex={-1} aria-label="About">
          <div className="about-page-art" aria-hidden="true">
            <span className="home-orbit home-orbit--blue about-page-orbit about-page-orbit--large"><span /><span /></span>
            <span className="home-orbit home-orbit--rose about-page-orbit about-page-orbit--small"><span /><span /></span>
          </div>
          <AboutChapters
            chapterId={chapterId}
            onToggle={(id, trigger) => openDetail('/about', id, trigger)}
            onSelectOpenChapter={(id, trigger) => openDetail('/about', id, trigger)}
          />
        </section>

        <div className="ticks" aria-hidden="true" />
        <div id="spacer" aria-hidden="true" />
      </main>
    </div>
  )
}

export default App
