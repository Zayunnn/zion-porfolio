import { mastery, skills } from '../data.js'
import Icon from './Icons.jsx'
import Chibi from './Chibi.jsx'
import './Skills.css'

function SkillColumn({ side }) {
  return (
    <div className="skill-column">
      {skills.filter(skill => skill.side === side).map(({ group, icon, items }) => (
        <section className="skill-window" key={group}>
          <h3><Icon name={icon} size={22} />{group}</h3>
          <dl>
            {items.map(({ name, rank }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd data-rank={rank}>
                  <svg viewBox="0 0 36 40" aria-hidden="true">
                    <path d="M18 2 34 11V29L18 38 2 29V11Z" />
                  </svg>
                  <span className="sr-only">Rank </span>{rank}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <div className="section">
        <h2 className="section-title" id="skills-title">Skills</h2>
        <div className="skills-layout">
          <Chibi />
          <SkillColumn side="left" />
          <SkillColumn side="right" />
        </div>
        <div className="mastery-key">
          Mastery<span className="sr-only"> from lowest to highest</span>
          {mastery.map(rank => <span key={rank} data-rank={rank}>{rank}</span>)}
        </div>
      </div>
    </section>
  )
}
