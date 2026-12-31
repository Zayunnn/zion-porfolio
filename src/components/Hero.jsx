import { useRef } from 'react'
import { hero, profile } from '../data.js'
import Icon from './Icons.jsx'
import IdCard from './IdCard.jsx'
import HeroGrid from './HeroGrid.jsx'
import './Hero.css'

export default function Hero({ withAura = true }) {
  const trailRef = useRef(null)

  return (
    <section id="top" className="hero">
      <HeroGrid />
      {withAura && <canvas ref={trailRef} className="hero-trail" aria-hidden="true" />}
      <div className="hero-inner">
        <div className="hero-text">
          {/* "panel" reuses the glowing corner brackets from App.css */}
          <div className="panel hero-notice">
            <Icon name="alert" />
            <span>{hero.notification}</span>
          </div>

          <h1 className="hero-name">
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="hero-role">{profile.role}</p>
          <p className="hero-tagline">{hero.tagline}</p>

          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary">View projects</a>
            <a href="#contact" className="btn btn-ghost">Contact me</a>
          </div>

          <ul className="hero-chips" aria-label="Highlights">
            {hero.chips.map((chip) => (
              <li key={chip} className="chip">{chip}</li>
            ))}
          </ul>
        </div>

        <IdCard trailRef={withAura ? trailRef : null} />
      </div>
    </section>
  )
}
