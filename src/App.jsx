import './App.css'
import SiteNav from './components/SiteNav'
import Home from './sections/Home'
import Career from './sections/Career'
import Projects from './sections/Projects'
import About from './sections/About'
import { useSectionNavigation } from './hooks/useSectionNavigation'

export default function App() {
  const {
    shellRef, navRef, path, targetId, detailId, presentationLayout, careerDetailVisible,
    handleRouteNavigation, skipToContent, openDetail, closeDetail,
  } = useSectionNavigation()

  return (
    <div ref={shellRef} className={`site-shell site-shell--career-presentation${careerDetailVisible ? ' site-shell--career-detail' : ''}`}>
      <a className="skip-link" href={`#${targetId}`} hidden={careerDetailVisible} onClick={skipToContent}>Skip to content</a>
      <SiteNav ref={navRef} onNavigate={handleRouteNavigation} hidden={careerDetailVisible} />
      <main className="site-main">
        <Home onNavigate={handleRouteNavigation} />
        <Career
          detailId={path === '/career' ? detailId : null}
          presentationLayout={presentationLayout}
          onOpen={(id, trigger) => openDetail('/career', id, trigger)}
          onClose={closeDetail}
        />
        <Projects
          expandedProjectId={path === '/projects' ? detailId : null}
          onToggleProject={(id, trigger) => openDetail('/projects', id, trigger)}
          presentationLayout={presentationLayout}
          routeActive={path === '/projects'}
        />
        <About
          chapterId={path === '/about' ? detailId : null}
          onToggle={(id, trigger) => openDetail('/about', id, trigger)}
        />
        <div className="ticks" aria-hidden="true" />
        <div id="spacer" aria-hidden="true" />
      </main>
    </div>
  )
}
