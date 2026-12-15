import ProjectGallery from '../components/ProjectGallery'

export default function Projects({ expandedProjectId, onToggleProject, presentationLayout, routeActive }) {
  const hasPresentedProject = presentationLayout && Boolean(expandedProjectId)

  return (
    <section id="projects" className="projects-page" tabIndex={-1} aria-label="Projects">
      <div className={`projects-content${hasPresentedProject ? ' projects-content--expanded' : ''}`}>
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
        <header className="projects-intro" hidden={hasPresentedProject}>
          <div className="projects-intro-inner">
            <p className="projects-eyebrow">Projects and ideas</p>
            <h2 id="projects-title">Projects, with a purpose</h2>
            <p>A collection of projects that combine my interests in finance, technology, and practical problem-solving.</p>
          </div>
        </header>

        <ProjectGallery
          expandedProjectId={expandedProjectId}
          onToggleProject={onToggleProject}
          presentationLayout={presentationLayout}
          routeActive={routeActive}
        />
      </div>
    </section>
  )
}
