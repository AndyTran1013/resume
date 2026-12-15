const sections = [
  ['responsibilities', 'Responsibilities'],
  ['achievements', 'Achievements'],
  ['projects', 'Relevant work'],
]

export default function RoleSections({ role, compact = false }) {
  const Heading = compact ? 'h4' : 'h3'
  const Wrapper = compact ? 'div' : 'section'

  return sections.map(([field, title]) => {
    const items = role[field]
    if (!items?.length) return null

    return (
      <Wrapper key={field} className={compact ? 'career-detail-section' : undefined}>
        <Heading>{title}</Heading>
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </Wrapper>
    )
  })
}
