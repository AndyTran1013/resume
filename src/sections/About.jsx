import AboutChapters from '../components/AboutChapters'

export default function About({ chapterId, onToggle }) {
  return (
    <section id="about" className="about-page" tabIndex={-1} aria-label="About">
      <div className="about-page-art" aria-hidden="true">
        <span className="home-orbit home-orbit--blue about-page-orbit about-page-orbit--large"><span /><span /></span>
        <span className="home-orbit home-orbit--rose about-page-orbit about-page-orbit--small"><span /><span /></span>
      </div>
      <AboutChapters chapterId={chapterId} onToggle={onToggle} />
    </section>
  )
}
