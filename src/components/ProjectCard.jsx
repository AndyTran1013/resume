export default function ProjectCard({ project, index, isExpanded, onToggle }) {
  const detailId = `${project.id}-details`

  return (
    <article className={`project-card${isExpanded ? ' project-card--expanded' : ''}`}>
      <div className="project-card-summary">
        <button
          className="project-card-trigger"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={detailId}
          aria-label={`${isExpanded ? 'Close project' : 'Explore project'}: ${project.title}`}
          data-detail-trigger={project.id}
          onClick={(event) => onToggle(project.id, event.currentTarget)}
        >
          {isExpanded ? (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <span className="project-card-action" aria-hidden="true">Explore project →</span>
          )}
        </button>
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
  )
}
