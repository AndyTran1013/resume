import { Link, useLocation } from 'react-router'
import { siteRoutes } from '../siteRoutes'
import './SiteNav.css'

const profiles = [
  { name: 'LinkedIn', icon: 'linkedin-icon', url: 'https://www.linkedin.com/in/andtran1013/' },
  { name: 'GitHub', icon: 'github-icon', url: 'https://github.com/AndyTran1013' },
]

export default function SiteNav({ ref, onNavigate, hidden }) {
  const { pathname } = useLocation()
  return (
    <nav ref={ref} className={`site-navigation${pathname === '/' ? ' site-navigation--home' : ''}`} aria-label="Primary navigation" inert={hidden}>
      <div className="site-navigation-pages">
        {siteRoutes.map(({ path, label }) => (
          <Link
            to={path}
            key={path}
            aria-current={pathname === path ? 'page' : undefined}
            onClick={(event) => onNavigate(event, path)}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="site-navigation-profiles">
        {profiles.map(({ name, icon, url }) => (
          <a className="site-profile-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Andy Tran on ${name} (opens in a new tab)`} key={name}>
            <svg width="22" height="22" aria-hidden="true">
              <use href={`${import.meta.env.BASE_URL}icons.svg#${icon}`} />
            </svg>
          </a>
        ))}
      </div>
    </nav>
  )
}
