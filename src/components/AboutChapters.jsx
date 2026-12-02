import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue, useReducedMotion } from 'motion/react'
import './AboutChapters.css'

const chapterDuration = 0.7
const pathWidth = 520
const pathHeight = 480

const chapters = [
  { id: 'education', number: '01', label: 'Education', previewTitle: 'Where it started', previewSummary: 'University of Toronto · Rotman Commerce', tint: '#c5eaff', ring: '#78bee8' },
  { id: 'interests', number: '02', label: 'Interests', previewTitle: 'Outside the office', previewSummary: 'A few things I enjoy away from work.', tint: '#ffd5df', ring: '#ec96a9' },
  { id: 'working', number: '03', label: 'What I’m Working On', previewTitle: 'Always learning', previewSummary: 'Personal projects, technology, and things I’m exploring.', tint: '#f8e5a0', ring: '#e9cc6f' },
]

function ChapterDetails({ chapter }) {
  if (chapter.id === 'education') {
    return <>
      <h2>University of Toronto</h2>
      <p className="about-chapter-lede">Bachelor of Commerce with Distinction</p>
      <div className="about-chapter-rule" />
      <dl className="about-education-facts">
        <div><dt>Focus</dt><dd>Finance &amp; Economics Specialist, Rotman Commerce</dd></div>
        <div><dt>Years</dt><dd>2011–2015</dd></div>
      </dl>
    </>
  }

  if (chapter.id === 'interests') {
    return <>
      <h2>Outside the office</h2>
      <p className="about-chapter-lede">I enjoy staying active, exploring new places, and finding new things to learn.</p>
      <ul className="about-interest-list" aria-label="Interests">
        {['Badminton', 'Climbing', 'Skiing', 'Motorcycles', 'Travel'].map((interest, index) => (
          <li key={interest}><span>{String(index + 1).padStart(2, '0')}</span>{interest}</li>
        ))}
      </ul>
    </>
  }

  return <>
    <h2>What I’m working on</h2>
    <p className="about-chapter-lede">Outside of work, I enjoy experimenting with technology and building things that make everyday life a little easier.</p>
    <ul className="about-working-list" aria-label="Current interests and projects">
      <li><h3>Personal finance tools</h3><p>Developing a more practical way to manage and understand my finances.</p></li>
      <li><h3>Home technology</h3><p>Experimenting with TRMNL displays, self-hosting, and NAS infrastructure.</p></li>
      <li><h3>Programming &amp; automation</h3><p>Exploring Python, automation, and AI-assisted software development through personal projects.</p></li>
    </ul>
  </>
}

function ChapterCopy({ ref, chapter, reduceMotion, children }) {
  const isPresent = useIsPresent()
  return (
    <motion.div
      ref={ref}
      className="about-copy-panel"
      initial={reduceMotion ? false : { opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: reduceMotion ? 1 : 0, x: reduceMotion ? 0 : -12, transition: { duration: reduceMotion ? 0 : 0.16 } }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
      aria-hidden={!isPresent}
      inert={!isPresent}
    >
      <p className="about-eyebrow">Chapter {chapter.number} / {chapter.label}</p>
      {children}
    </motion.div>
  )
}

function AboutReveal({ className, id, visible, children }) {
  return (
    <div id={id} className={`about-reveal ${className}`} data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <div className="about-reveal-inner">{children}</div>
    </div>
  )
}

export default function AboutChapters({ chapterOpen, onToggle, onSelectOpenChapter }) {
  const [activeChapterId, setActiveChapterId] = useState('education')
  const reduceMotion = useReducedMotion()
  const duration = reduceMotion ? 0 : chapterDuration
  const activeChapterIndex = chapters.findIndex(({ id }) => id === activeChapterId)
  const chapter = chapters[activeChapterIndex]
  const chapterProgress = chapters.length > 1 ? activeChapterIndex / (chapters.length - 1) : 0
  const pathRef = useRef(null)
  const travelProgress = useMotionValue(0)
  const orbitLeft = useMotionValue('0%')
  const orbitTop = useMotionValue('0%')
  const chapterVisualStyle = {
    '--orbit-tint': chapter.tint,
    '--orbit-ring': chapter.ring,
  }

  function selectChapter(id) {
    if (id === activeChapterId) return
    if (chapterOpen) onSelectOpenChapter(() => setActiveChapterId(id))
    else setActiveChapterId(id)
  }

  useLayoutEffect(() => {
    const path = pathRef.current
    if (!path) return undefined

    const pathLength = path.getTotalLength()
    const updateOrbitPosition = (progress) => {
      const point = path.getPointAtLength(pathLength * progress)
      // The SVG stretches with the art area; percentages keep the circle on that same curve.
      orbitLeft.set(`${point.x / pathWidth * 100}%`)
      orbitTop.set(`${point.y / pathHeight * 100}%`)
    }

    const unsubscribe = travelProgress.on('change', updateOrbitPosition)
    updateOrbitPosition(travelProgress.get())

    if (reduceMotion) {
      travelProgress.set(chapterProgress)
      return unsubscribe
    }

    const journey = animate(travelProgress, chapterProgress, {
      duration: chapterDuration,
      ease: 'easeInOut',
    })

    return () => {
      journey.stop()
      unsubscribe()
    }
  }, [chapterProgress, reduceMotion, travelProgress, orbitLeft, orbitTop])

  return <div className="about-content">
    <AboutReveal className="about-intro-reveal" visible={!chapterOpen}>
      <header className="about-intro">
        <p className="about-eyebrow">A little more about me</p>
        <h2 id="about-title">Beyond the numbers</h2>
        <p>My background and the interests that keep me curious, one chapter at a time.</p>
      </header>
    </AboutReveal>

    <div className={`about-chapter${chapterOpen ? ' about-chapter--open' : ''}`} style={chapterVisualStyle}>
      <div className="about-chapter-topline">
        <nav className="about-chapter-nav" aria-label="About chapters">
          {chapters.map(({ id, number, label }) => <button
            className="about-chapter-nav-button"
            type="button"
            key={id}
            aria-pressed={activeChapterId === id}
            onClick={() => selectChapter(id)}
          ><span>{number}</span> {label}</button>)}
        </nav>
        <button
          className="about-chapter-toggle"
          type="button"
          aria-expanded={chapterOpen}
          aria-controls="about-chapter-details"
          onClick={onToggle}
        >
          {chapterOpen ? '← Back to About' : `Explore ${chapter.label} ↗`}
        </button>
      </div>

      <div className="about-chapter-scene">
        <div className="about-chapter-art" aria-hidden="true">
          <svg className="about-chapter-path" viewBox={`0 0 ${pathWidth} ${pathHeight}`} preserveAspectRatio="none">
            <path ref={pathRef} d="M 85 230 C 165 185 220 265 290 225 S 370 195 405 220" />
          </svg>
          <motion.div
            className="about-chapter-orbit"
            initial={false}
            style={{ left: orbitLeft, top: orbitTop, x: '-50%', y: '-50%' }}
            animate={{ rotate: chapterOpen ? 65 : 0 }}
            transition={{ duration, ease: [0.76, 0, 0.24, 1] }}
          ><span /><span /><span /></motion.div>
          <span className="about-chapter-star">✳</span>
          <span className="about-chapter-spark">✧</span>
        </div>

        <div className="about-chapter-copy">
          <AboutReveal className="about-chapter-preview" visible={!chapterOpen}>
            <AnimatePresence initial={false} mode="popLayout">
              <ChapterCopy key={chapter.id} chapter={chapter} reduceMotion={reduceMotion}>
                <h3>{chapter.previewTitle}</h3>
                <p>{chapter.previewSummary}</p>
              </ChapterCopy>
            </AnimatePresence>
          </AboutReveal>
          <AboutReveal className="about-chapter-details" id="about-chapter-details" visible={chapterOpen}>
            <AnimatePresence initial={false} mode="popLayout">
              <ChapterCopy key={chapter.id} chapter={chapter} reduceMotion={reduceMotion}>
                <ChapterDetails chapter={chapter} />
              </ChapterCopy>
            </AnimatePresence>
          </AboutReveal>
        </div>
      </div>
    </div>
  </div>
}
