import { useLayoutEffect, useRef } from 'react'
import { skills } from '../data.js'
import Chibi from './Chibi.jsx'
import './Skills.css'

// The hologram finishes as the stage pins, so the sidebar link also
// lands on the complete character. The windows open between 25% and 85%.
function useSkillsReveal() {
  const track = useRef(null)

  useLayoutEffect(() => {
    const section = track.current
    const stage = section.firstElementChild
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    let distance = 0
    let previous

    function update() {
      frame = null
      if (!distance) return
      const top = section.getBoundingClientRect().top
      const progress = Math.min(1, Math.max(0, 0.25 - 0.75 * top / distance))
      if (progress !== previous) {
        stage.style.setProperty('--progress', progress)
        previous = progress
      }
    }

    function schedule() {
      if (distance && !frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      // Never pin content that's too tall to read, e.g. at high browser zoom.
      const pin = !reduced.matches && stage.offsetHeight <= window.innerHeight + 1
      section.classList.toggle('is-pinned', pin)
      distance = pin ? section.offsetHeight - stage.offsetHeight : 0
      if (!distance) {
        stage.style.removeProperty('--progress')
        previous = undefined
      }
      cancelAnimationFrame(frame)
      update()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      reduced.removeEventListener('change', measure)
    }
  }, [])

  return track
}

function WindowTrim() {
  return (
    <div className="skill-trim" aria-hidden="true">
      <svg className="skill-crest" viewBox="0 0 108 24">
        <path d="M2 22h104M54 2l8 11-8 9-8-9Z M49 21Q33 1 24 21Q27 9 13 18L6 22M59 21Q75 1 84 21Q81 9 95 18L102 22" />
        <path fill="currentColor" d="M54 9l3 4-3 4-3-4ZM31 21q4-8 11 0Zm46 0q-4-8-11 0Z" />
      </svg>
      {['tl', 'tr', 'bl', 'br'].map(corner => (
        <svg key={corner} className={`skill-corner ${corner}`} viewBox="0 0 48 44">
          <path d="M1 43V14Q12 12 14 1H47M6 36V18Q15 15 18 6H41M7 7Q12 25 28 26Q25 12 7 7ZM28 26Q33 13 46 12Q31 11 28 26ZM28 26Q13 29 12 41Q11 29 28 26Z" />
          <path fill="currentColor" d="M4 4l9 2-7 7ZM14 14l9 5 3 6-6-3Z" />
        </svg>
      ))}
    </div>
  )
}

function SkillColumn({ side }) {
  const groups = skills.filter(skill => skill.side === side)
  return (
    <div className={`skill-column skill-${side}`}>
      {groups.map(({ group, items }, index) => {
        // Alternate left and right, from the top pair to the bottom pair.
        const order = index * 2 + (side === 'right' ? 1 : 0)
        return (
          <section className="skill-window" key={group} style={{ '--order': order }}>
            <div className="skill-glass">
              <WindowTrim />
              <h3>{group}</h3>
              <div className="skill-rule" aria-hidden="true"><i /></div>
              <dl>
                {items.map(({ name, rank }, row) => (
                  <div key={name} style={{ '--row': row / items.length }}>
                    <dt>{name}</dt>
                    <dd data-rank={rank}>
                      <span className="sr-only">Rank </span>{rank}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default function Skills() {
  const track = useSkillsReveal()
  return (
    <section id="skills" aria-labelledby="skills-title" ref={track}>
      <div className="skills-stage">
        <div className="section">
          <h2 className="section-title" id="skills-title">Skills</h2>
          <div className="skills-layout">
            <Chibi />
            <SkillColumn side="left" />
            <SkillColumn side="right" />
          </div>
        </div>
      </div>
    </section>
  )
}
