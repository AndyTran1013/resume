import { useLayoutEffect, useRef } from 'react'
import { projects } from '../data/projects'
import { projectTransitionDuration } from '../responsive'
import './ProjectGallery.css'

function measureCard(slot) {
  const card = slot.firstElementChild
  return {
    card,
    bounds: card.getBoundingClientRect(),
    columns: getComputedStyle(card).gridTemplateColumns,
    slotHeight: slot.getBoundingClientRect().height,
  }
}

export default function ProjectGallery({ expandedProjectId, onToggleProject }) {
  const gallery = useRef(null)
  const slides = useRef([])
  const featuredProjectId = projects[0].id
  const numberedProjects = projects.map((project, index) => ({ project, index }))
  const displayedProjects = expandedProjectId
    ? [
        ...numberedProjects.filter(({ project }) => project.id === expandedProjectId),
        ...numberedProjects.filter(({ project }) => project.id !== expandedProjectId),
      ]
    : numberedProjects

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stopSlides = () => {
      slides.current.forEach((stop) => stop())
      slides.current = []
    }
    const width = window.innerWidth
    const stopOnResize = () => {
      if (window.innerWidth !== width) stopSlides()
    }
    preference.addEventListener('change', stopSlides)
    window.addEventListener('resize', stopOnResize)
    return () => {
      preference.removeEventListener('change', stopSlides)
      window.removeEventListener('resize', stopOnResize)
      stopSlides()
    }
  }, [expandedProjectId])

  function toggleProject(id, trigger) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onToggleProject(id, trigger)
      return
    }

    // Capture the sizes and positions on screen, including any slide in progress.
    const previousCards = new Map(
      Array.from(gallery.current.children, (slot) => [slot, measureCard(slot)]),
    )
    onToggleProject(id, trigger)

    // Measure the committed grid before taking any cards out of its layout.
    const targetCards = Array.from(gallery.current.children, (slot) => [slot, measureCard(slot)])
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
      slides.current.push(stop)
    }
  }

  return (
    <div className={`projects-content${expandedProjectId ? ' projects-content--expanded' : ''}`}>
      <div className="projects-art" aria-hidden="true">
        <div className="projects-art-scene">
          <svg viewBox="0 0 520 850" preserveAspectRatio="none">
            <path d="M 40 150 C 340 70 90 430 450 700" />
          </svg>
          <span className="home-orbit home-orbit--blue"><span /><span /></span>
          <span className="home-orbit home-orbit--rose"><span /><span /></span>
          <span className="home-orbit home-orbit--yellow"><span /><span /></span>
        </div>
      </div>
      <header className="projects-intro" hidden={Boolean(expandedProjectId)}>
        <div className="projects-intro-inner">
          <p className="projects-eyebrow">Projects and ideas</p>
          <h2 id="projects-title">Projects, with a purpose</h2>
          <p>A collection of projects that combine my interests in finance, technology, and practical problem-solving.</p>
        </div>
      </header>

      <div ref={gallery} className={`project-gallery${expandedProjectId ? ' project-gallery--expanded' : ''}`}>
        {displayedProjects.map(({ project, index }) => {
          const isExpanded = expandedProjectId === project.id
          const detailId = `${project.id}-details`

          return (
            <div
              className={`project-slot${!expandedProjectId && project.id === featuredProjectId ? ' project-slot--featured' : ''}${isExpanded ? ' project-slot--expanded' : ''}`}
              key={project.id}
              data-project-id={project.id}
            >
              <article className={`project-card${isExpanded ? ' project-card--expanded' : ''}`}>
                <div className="project-card-summary">
                  <button
                    className="project-card-trigger"
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={detailId}
                    aria-label={`${isExpanded ? 'Close' : 'Explore'} ${project.title} project details`}
                    onClick={(event) => toggleProject(project.id, event.currentTarget)}
                  />
                  <span className="project-preview">
                    <img src={`${import.meta.env.BASE_URL}${project.preview}`} alt={project.previewAlt} />
                  </span>
                  <span className="project-card-heading">
                    <span className="project-number">
                      {String(index + 1).padStart(2, '0')} / {project.category} · <span className="project-period">{project.period}</span>
                    </span>
                    <span className="project-title">{project.title}</span>
                    <span className="project-teaser">{project.teaser}</span>
                  </span>
                  <span className="project-skills" aria-label="Technologies and skills">
                    {project.skills.map((skill) => <span key={skill}>{skill}</span>)}
                  </span>
                </div>

                <div className="project-details" id={detailId} hidden={!isExpanded}>
                  <div className="project-details-inner">
                    <p className="projects-eyebrow">Inside the project</p>
                    <h2>{project.title}</h2>
                    <dl>
                      <div><dt>The problem</dt><dd>{project.problem}</dd></div>
                      <div><dt>{project.approachLabel ?? 'What I built'}</dt><dd>{project.approach}</dd></div>
                      <div><dt>The result</dt><dd>{project.result}</dd></div>
                    </dl>
                    {project.process && <p className="project-process">{project.process}</p>}
                    {(project.liveUrl || project.sourceUrl) && (
                      <div className="project-links">
                        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">View live site ↗</a>}
                        {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer">View source ↗</a>}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          )
        })}
      </div>
    </div>
  )
}
