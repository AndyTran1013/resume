import { Component, createRef } from 'react'
import { projects } from '../data/projects'
import { animateGallery, measureGallery } from '../utils/projectAnimations'
import ProjectCard from './ProjectCard'
import './ProjectGallery.css'

const numberedProjects = projects.map((project, index) => ({ project, index }))

export default class ProjectGallery extends Component {
  gallery = createRef()
  slides = []

  componentDidMount() {
    this.preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.width = window.innerWidth
    this.preference.addEventListener('change', this.stopSlides)
    window.addEventListener('resize', this.handleResize)
  }

  componentWillUnmount() {
    this.preference.removeEventListener('change', this.stopSlides)
    window.removeEventListener('resize', this.handleResize)
    this.stopSlides()
  }

  handleResize = () => {
    if (window.innerWidth === this.width) return
    this.width = window.innerWidth
    this.stopSlides()
  }

  stopSlides = () => {
    this.slides.forEach((stop) => stop())
    this.slides = []
  }

  getSnapshotBeforeUpdate(previous) {
    const { expandedProjectId, presentationLayout, routeActive } = this.props
    if (!presentationLayout || !previous.presentationLayout || !routeActive || !previous.routeActive
      || previous.expandedProjectId === expandedProjectId || this.preference.matches) return null

    // Measure the cards before React reorders them, including any slide in progress.
    return measureGallery(this.gallery.current)
  }

  componentDidUpdate(previous, _state, previousCards) {
    const { expandedProjectId, presentationLayout, routeActive } = this.props
    if (previous.expandedProjectId === expandedProjectId && previous.presentationLayout === presentationLayout
      && previous.routeActive === routeActive) return

    this.stopSlides()
    if (!previousCards) return

    this.slides = animateGallery(this.gallery.current, previousCards)
  }

  render() {
    const { expandedProjectId, onToggleProject, presentationLayout } = this.props
    const hasPresentedProject = presentationLayout && Boolean(expandedProjectId)
    const displayedProjects = hasPresentedProject
      ? [
          ...numberedProjects.filter(({ project }) => project.id === expandedProjectId),
          ...numberedProjects.filter(({ project }) => project.id !== expandedProjectId),
        ]
      : numberedProjects

    const galleryClass = presentationLayout ? 'project-gallery' : 'project-gallery project-gallery--inline'
    return (
      <div ref={this.gallery} className={hasPresentedProject ? 'project-gallery project-gallery--expanded' : galleryClass}>
        {displayedProjects.map(({ project, index }) => {
          const isExpanded = expandedProjectId === project.id
          const classes = ['project-slot']
          if (!hasPresentedProject && index === 0) classes.push('project-slot--featured')
          if (presentationLayout && isExpanded) classes.push('project-slot--expanded')
          return (
            <div className={classes.join(' ')} key={project.id} data-project-id={project.id}>
              <ProjectCard
                project={project}
                index={index}
                isExpanded={isExpanded}
                onToggle={onToggleProject}
              />
            </div>
          )
        })}
      </div>
    )
  }
}
