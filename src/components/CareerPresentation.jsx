import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { careerCompanies as companies } from '../data/careerCompanies'
import { scrollWindowTo } from '../utils/scrollWindowTo'
import './CareerPresentation.css'

const circleTransitionDuration = 0.85
const detailTextDuration = 0.4

export default function CareerPresentation({ roles, selectedId, onOpen, onClose }) {
  const selectedRole = roles.find((role) => role.id === selectedId)
  const selectedCompanyName = selectedRole?.company ?? selectedId
  const visibleRoles = selectedCompanyName ? roles.filter((role) => role.company === selectedCompanyName) : []
  const selected = visibleRoles[0]
  const selectedCompanyIndex = companies.findIndex((company) => company.name === selected?.company)
  const [selection, setSelection] = useState({ id: null, index: -1, direction: 1, opening: false })
  if (selectedId !== selection.id) {
    setSelection({
      id: selectedId,
      index: selectedCompanyIndex,
      direction: selection.index <= selectedCompanyIndex ? 1 : -1,
      opening: selection.id === null,
    })
  }
  const { direction: travelDirection, opening: openingFromOverview } = selection
  const reduceMotion = useReducedMotion()
  const heading = useRef(null)
  const roleSections = useRef({})
  const transition = { duration: reduceMotion ? 0 : circleTransitionDuration, ease: [0.76, 0, 0.24, 1] }

  useLayoutEffect(() => {
    if (selectedId && openingFromOverview) heading.current?.focus({ preventScroll: true })
  }, [selectedId, openingFromOverview])

  const targetRoleId = selectedRole && visibleRoles.length > 1 ? selectedRole.id : null

  useEffect(() => {
    const targetId = targetRoleId
    if (!targetId) return undefined

    const startingFocus = document.activeElement
    let stopScroll
    const delay = window.setTimeout(() => {
      const target = roleSections.current[targetId]
      if (!target || document.activeElement !== startingFocus) return

      const targetHeading = target.querySelector('h2')
      const headingBounds = targetHeading?.getBoundingClientRect()
      if (headingBounds && headingBounds.top >= 100
        && headingBounds.bottom <= window.innerHeight * 0.55) {
        targetHeading.focus({ preventScroll: true })
        return
      }

      const destination = target.getBoundingClientRect().top + window.scrollY - 100
      stopScroll = scrollWindowTo(destination, {
        duration: 0.9,
        instant: reduceMotion,
        onComplete: () => {
          if (document.activeElement === startingFocus) targetHeading?.focus({ preventScroll: true })
        },
      })
    }, reduceMotion ? 0 : (circleTransitionDuration + detailTextDuration) * 1000)

    return () => {
      window.clearTimeout(delay)
      stopScroll?.()
    }
  }, [targetRoleId, reduceMotion])

  return (
    <div className="career-presentation">
      <motion.div
        className="presentation-intro"
        initial={false}
        animate={{
          height: selected ? 0 : 'auto',
          opacity: selected ? 0 : 1,
        }}
        transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeInOut' }}
        style={{ overflow: 'hidden' }}
        aria-hidden={Boolean(selected)}
        inert={Boolean(selected)}
      >
        <p className="presentation-eyebrow">A little curiosity. A lot of data.</p>
        <h2>Connecting the dots</h2>
        <p>My career in banking, analytics, and making things work better. Pick a role to explore.</p>
      </motion.div>

      <div
        className={`career-stage${selected ? ' career-stage--detail' : ''}`}
      >
        <div className="stage-grain" aria-hidden="true" />
        <motion.div className="journey-decoration" aria-hidden="true" animate={{ opacity: selected ? 0 : 1 }} transition={transition}>
          <svg viewBox="0 0 1000 260" preserveAspectRatio="none">
            <path d="M 70 155 C 220 -20 330 285 500 140 S 800 10 940 145" />
          </svg>
          <span className="journey-star decorative-star" />
          <span className="journey-spark">✧</span>
        </motion.div>

        {companies.map((company, index) => {
          const active = selected?.company === company.name
          const position = `${(index + 0.5) * 100 / companies.length}%`
          return (
            <div className="company-geometry" key={company.name} style={{ '--company-colour': company.colour, '--company-tint': company.tint, '--company-ring': company.ring }}>
              {/* Only decorative geometry changes size; text is never scaled. */}
              <motion.div
                className="company-orbit"
                style={{ x: '-50%', y: '-50%' }}
                aria-hidden="true"
                initial={false}
                animate={{
                  left: selected ? (active ? '0%' : position) : position,
                  top: selected && active ? 190 : 154,
                  width: selected && active ? 590 : 230,
                  height: selected && active ? 590 : 230,
                  opacity: selected && !active ? 0 : 1,
                  rotate: selected && active ? 100 : 0,
                }}
                transition={transition}
              ><span /><span /><span /></motion.div>
              <motion.button
                className="presentation-company"
                type="button"
                aria-label={`Explore all roles at ${company.name}`}
                tabIndex={selected ? -1 : 0}
                aria-hidden={Boolean(selected)}
                inert={Boolean(selected)}
                initial={false}
                style={{ x: '-50%', y: '-50%' }}
                animate={{
                  left: selected && active ? '12%' : position,
                  top: selected && active ? 240 : 154,
                  width: selected && active ? 250 : 100,
                  height: selected && active ? 250 : 100,
                  opacity: selected && !active ? 0 : 1,
                }}
                transition={transition}
                data-detail-trigger={`company-${company.name}`}
                onClick={(event) => onOpen(company.name, event.currentTarget)}
              >
                <motion.span
                  className="company-logo-lockup"
                  initial={false}
                  animate={{ scale: selected && active ? 2 : 1 }}
                  transition={transition}
                >
                  <img
                    className={`company-logo company-logo--${company.name.toLowerCase()}`}
                    src={`${import.meta.env.BASE_URL}assets/companies/${company.asset}`}
                    alt=""
                  />
                  {company.showName && <span className="company-logo-name">{company.name}</span>}
                </motion.span>
              </motion.button>
            </div>
          )
        })}

        <motion.div
          className="journey-overview"
          animate={{ opacity: selected ? 0 : 1, y: selected && !reduceMotion ? 16 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25, delay: selected || reduceMotion ? 0 : 0.55 }}
          aria-hidden={Boolean(selected)}
          inert={Boolean(selected)}
        >
          <div className="journey-companies">
            {companies.map((company) => (
              <div className="journey-company" key={company.name}>
                <p className="chapter-number">{company.number} / {company.caption}</p>
                {roles.filter((role) => role.company === company.name).map((role) => (
                  <button className="journey-role" key={role.id} data-detail-trigger={`role-${role.id}`} onClick={(event) => onOpen(role.id, event.currentTarget)}>
                    <span>{role.title}</span>
                    <span className="journey-dates">{role.startLabel} – {role.endLabel} <span aria-hidden="true">↗</span></span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </motion.div>

        {selected && (
          <div className="role-screen">
            <h1 className="role-screen-title">Career experience at {selected.company}</h1>
            <button className="journey-back" onClick={onClose}>← Back to career</button>
            <nav className="company-navigation" aria-label="Career company navigation">
              {companies.map((company, index) => {
                const isActive = index === selectedCompanyIndex
                return (
                  <button
                    type="button"
                    className={`company-navigation-button${isActive ? ' company-navigation-button--active' : ''}`}
                    key={company.name}
                    onClick={(event) => { if (!isActive) onOpen(company.name, event.currentTarget) }}
                    aria-label={`View ${company.name} career experience`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <img src={`${import.meta.env.BASE_URL}assets/companies/${company.navigationAsset}`} alt="" />
                  </button>
                )
              })}
            </nav>
            <AnimatePresence mode="wait" custom={travelDirection}>
              <motion.div
                className="role-screen-content-group"
                key={selected.company}
                custom={travelDirection}
                initial={(direction) => ({ opacity: reduceMotion ? 1 : 0, x: reduceMotion ? 0 : direction * 36 })}
                animate={{ opacity: 1, x: 0 }}
                exit={(direction) => ({
                  opacity: reduceMotion ? 1 : 0,
                  x: reduceMotion ? 0 : direction * -36,
                  transition: { duration: reduceMotion ? 0 : detailTextDuration, ease: 'easeInOut' },
                })}
                transition={{
                  duration: reduceMotion ? 0 : detailTextDuration,
                  delay: openingFromOverview && !reduceMotion ? circleTransitionDuration : 0,
                  ease: 'easeInOut',
                }}
              >
                {visibleRoles.map((role, index) => (
                  <article
                    className="role-screen-content"
                    key={role.id}
                    ref={(element) => {
                      if (element) roleSections.current[role.id] = element
                      else delete roleSections.current[role.id]
                    }}
                  >
                    <p className="presentation-eyebrow">{role.company} / {role.department}{visibleRoles.length > 1 && ` · Role ${index + 1} of ${visibleRoles.length}`}</p>
                    <h2 ref={index === 0 ? heading : null} tabIndex={-1}>{role.title}</h2>
                    <p className="role-screen-dates"><time dateTime={role.startDate}>{role.startLabel}</time> – <time dateTime={role.endDate}>{role.endLabel}</time></p>
                    <p className="role-screen-summary">{role.summary}</p>
                    <div className="role-screen-sections">
                      {[
                        ['Responsibilities', role.responsibilities],
                        ['Achievements', role.achievements],
                        ['Relevant work', role.projects],
                      ].map(([title, items]) => items?.length > 0 && (
                        <section key={title}>
                          <h3>{title}</h3>
                          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                        </section>
                      ))}
                    </div>
                    {role.skills?.length > 0 && <ul className="presentation-skills" aria-label="Skills and technologies">{role.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>}
                  </article>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

