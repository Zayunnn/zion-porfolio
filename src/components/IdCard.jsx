import { idCard, profile } from '../data.js'
import photo from '../assets/zion.png'
import './IdCard.css'

// For now the strap hangs straight down, 200px long.
// Part 2 replaces this with points that move (the physics).
const STRAP_PATH = 'M 0 0 L 0 200'

// The school name repeated along the strap
const STRAP_TEXT = ` ${idCard.strap} •`.repeat(12)

export default function IdCard() {
  return (
    <div className="lanyard">
      {/* The strap: drawn with SVG so the text can follow its curve later */}
      <svg className="lanyard-svg" aria-hidden="true">
        <path className="lanyard-edge" d={STRAP_PATH} />
        <path className="lanyard-strap" id="lanyard-strap" d={STRAP_PATH} />
        <text className="lanyard-text" dy="3">
          <textPath href="#lanyard-strap">{STRAP_TEXT}</textPath>
        </text>
        <rect className="lanyard-hook" x="-16" y="-8" width="32" height="16" rx="3" />
      </svg>

      <div className="id-card">
        <div className="id-card-clip" aria-hidden="true" />
        <div className="panel id-card-body">
          <div className="id-card-slot" aria-hidden="true" />
          <p className="id-card-row">
            <span>Developer ID</span>
            <span className="id-card-rank">{idCard.rank}</span>
          </p>
          <img
            className="id-card-photo"
            src={photo}
            alt={`Photo of ${profile.firstName} ${profile.lastName}`}
            width="600"
            height="600"
          />
          <p className="id-card-name">{profile.firstName} {profile.lastName}</p>
          <p className="id-card-role">{profile.role}</p>
          <p className="id-card-row id-card-footer">
            <span>{idCard.footer}</span>
            <span aria-hidden="true">Drag me</span>
          </p>
          <div className="id-card-barcode" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
