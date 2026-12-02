import { projects } from '../data/projects'
import './ProjectGallery.css'

export default function ProjectGallery({ expandedProjectId, onToggleProject }) {
  const featuredProjectId = projects.find((project) => !project.placeholder)?.id
  const numberedProjects = projects.map((project, index) => ({ project, index }))
  const displayedProjects = expandedProjectId
    ? [
        ...numberedProjects.filter(({ project }) => project.id === expandedProjectId),
        ...numberedProjects.filter(({ project }) => project.id !== expandedProjectId),
      ]
    : numberedProjects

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
          <p>Live work and clearly marked ideas. Pick a project to explore.</p>
        </div>
      </header>

      <div className={`project-gallery${expandedProjectId ? ' project-gallery--expanded' : ''}`}>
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
                <button
                  className="project-card-trigger"
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={detailId}
                  aria-label={`${isExpanded ? 'Close' : 'Explore'} ${project.title} project details`}
                  onClick={(event) => onToggleProject(project.id, event.currentTarget)}
                >
                  <span className="project-preview">
                    {project.preview ? (
                      <img src={`${import.meta.env.BASE_URL}${project.preview}`} alt={project.previewAlt} />
                    ) : (
                      <span className={`project-preview-sample project-preview-sample--${project.previewTheme}`} aria-hidden="true">
                        <span className="project-preview-sample-label">Layout sample</span>
                        <span className="project-preview-sample-chart"><span /><span /><span /><span /></span>
                      </span>
                    )}
                  </span>
                  <span className="project-card-heading">
                    <span className="project-number">{String(index + 1).padStart(2, '0')} / {project.category}</span>
                    <span className="project-title">{project.title}</span>
                    <span className="project-teaser">{project.teaser}</span>
                  </span>
                  <span className="project-skills" aria-label={project.placeholder ? 'Possible technologies and skills' : 'Technologies and skills'}>
                    {project.skills.map((skill) => <span key={skill}>{skill}</span>)}
                  </span>
                </button>

                <div className="project-details" id={detailId} hidden={!isExpanded}>
                  <div className="project-details-inner">
                    <p className="projects-eyebrow">{project.placeholder ? 'Project concept · Not built' : 'Inside the project'}</p>
                    <h2>{project.title}</h2>
                    <dl>
                      <div><dt>{project.placeholder ? 'Possible problem' : 'The problem'}</dt><dd>{project.problem}</dd></div>
                      <div><dt>{project.approachLabel ?? (project.placeholder ? 'Possible approach' : 'What I built')}</dt><dd>{project.approach}</dd></div>
                      <div><dt>{project.placeholder ? 'Next step' : 'The result'}</dt><dd>{project.result}</dd></div>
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
