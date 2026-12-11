import './SystemIntro.css'

export default function SystemIntro() {
  return (
    <div className="system-intro">
      <div className="system-frame">
        <div className="system-bar system-bar--top" aria-hidden="true" />

        <section
          className="system-window"
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-title"
          aria-describedby="system-message"
        >
          <header className="system-header">
            <span className="system-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v6M12 16.5v.5" />
              </svg>
            </span>
            <h2 id="system-title" className="system-title">Notification</h2>
          </header>

          <p id="system-message" className="system-message">
            You have met the requirements to become a <strong>Player</strong>.
            <br />
            Will you accept?
          </p>

          <button type="button" className="system-button">
            Accept
          </button>
        </section>

        <div className="system-bar system-bar--bottom" aria-hidden="true" />
      </div>
    </div>
  )
}
