import './App.css'
import CareerCard from './components/CareerCard'
import CareerPresentation from './components/CareerPresentation'
import AboutChapters from './components/AboutChapters'
import ProjectGallery from './components/ProjectGallery'
import SiteNav from './components/SiteNav'
import { careerRoles } from './data/career'
import { careerCompanies } from './data/careerCompanies'
import { Link } from 'react-router'
import { useSectionNavigation } from './useSectionNavigation'

function App() {
  const {
    shellRef, navRef, path, targetId, detailId, presentationLayout, careerDetailVisible,
    handleRouteNavigation, skipToContent, openDetail, closeDetail,
  } = useSectionNavigation()
  const careerDetail = path === '/career' ? detailId : null
  const compactRoleId = careerRoles.find((role) => role.id === careerDetail || role.company === careerDetail)?.id
  const expandedProjectId = path === '/projects' ? detailId : null
  const chapterId = path === '/about' ? detailId : null

  return (
    <div ref={shellRef} className={`site-shell site-shell--career-presentation${careerDetailVisible ? ' site-shell--career-detail' : ''}`}>
      <a className="skip-link" href={`#${targetId}`} hidden={careerDetailVisible} onClick={skipToContent}>Skip to content</a>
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
            roles={ careerRoles }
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
            routeActive={path === '/projects'}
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
          />
        </section>

        <div className="ticks" aria-hidden="true" />
        <div id="spacer" aria-hidden="true" />
      </main>
    </div>
  )
}

export default App
