import './Career.css'
import CareerCard from '../components/CareerCard'
import CareerPresentation from '../components/CareerPresentation'
import { careerRoles } from '../data/career'
import { careerCompanies } from '../data/careerCompanies'

export default function Career({ detailId, presentationLayout, onOpen, onClose }) {
  const detailVisible = presentationLayout && Boolean(detailId)
  const compactRoleId = careerRoles.find((role) => role.id === detailId || role.company === detailId)?.id

  return (
    <section
      id="career-heading"
      className={`career career--career-presentation${detailVisible ? ' career--detail' : ''}`}
      tabIndex={-1}
      aria-label="Career"
    >
      <CareerPresentation
        roles={careerRoles}
        selectedId={detailVisible ? detailId : null}
        onOpen={onOpen}
        onClose={onClose}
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
                  if (compactRoleId === role.id) onClose()
                  else onOpen(role.id, event.currentTarget)
                }}
              />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
