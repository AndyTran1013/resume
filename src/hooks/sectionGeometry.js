import { siteRoutes } from '../siteRoutes'

export const routeTargets = Object.fromEntries(siteRoutes.map(({ path, targetId }) => [path, targetId]))

export function sectionTop(path) {
  const section = document.getElementById(routeTargets[path])
  return section ? section.getBoundingClientRect().top + window.scrollY : window.scrollY
}

export function visibleSectionPath() {
  const threshold = window.innerHeight * 0.35
  let currentPath = siteRoutes[0].path
  for (const { path, targetId } of siteRoutes) {
    const section = document.getElementById(targetId)
    if (section && section.getBoundingClientRect().top <= threshold) currentPath = path
  }
  return currentPath
}
