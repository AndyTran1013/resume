import { useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { careerRoles } from '../data/career'
import { careerCompanies } from '../data/careerCompanies'
import { aboutChapters } from '../data/aboutChapters'
import { projects } from '../data/projects'
import { routeTargets, sectionTop } from './sectionGeometry'

const detailIds = {
  '/career': new Set([...careerRoles.map(({ id }) => id), ...careerCompanies.map(({ name }) => name)]),
  '/projects': new Set(projects.map(({ id }) => id)),
  '/about': new Set(aboutChapters.map(({ id }) => id)),
}

export function detailTrigger(path, id, preferred) {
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

export function useDetailNavigation(presentationLayout, cancelSectionScroll) {
  const location = useLocation()
  const navigate = useNavigate()
  const requestedDetail = new URLSearchParams(location.search).get('detail')
  const detailId = detailIds[location.pathname]?.has(requestedDetail) ? requestedDetail : null
  const detailAction = useRef(null)
  const closingDetail = useRef(null)

  useEffect(() => {
    closingDetail.current = null
  }, [location.key])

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

  const consumeDetailAction = useCallback(() => {
    const action = detailAction.current
    detailAction.current = null
    return action
  }, [])

  return { detailId, consumeDetailAction, openDetail, closeDetail }
}
