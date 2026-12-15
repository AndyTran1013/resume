import './Home.css'
import { profile } from '../data/profile'
import { Link } from 'react-router'

export default function Home({ onNavigate }) {
  return (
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
        <p className="intro-eyebrow">{profile.eyebrow}</p>
        <h1 id="home-title">{profile.name}</h1>
        <p className="intro-lede">{profile.headline}</p>
        <p>{profile.description}</p>
        <Link className="explore-link" to="/career" onClick={(event) => onNavigate(event, '/career')}>
          Explore my career
        </Link>
      </div>
    </section>
  )
}
