
import { projects } from '../data.js'
import Icon from './Icons.jsx'
import './Projects.css'

export default function Projects() {
  const projectsPerRow = 2

  const lockedProjectSlots =
    projectsPerRow - (projects.length % projectsPerRow)

  return (
    <section id="projects" className="band">
      <div className="section">

        {/* System section heading */}
        <div className="projects-heading">
          <div>
            <p className="system-eyebrow">
              <span className="system-status-dot" />
              DEVELOPER PROJECTS // 001
            </p>

            <h2 className="section-title">Featured projects</h2>
          </div>

          <div className="system-heading-label">
            [ PROJECTS ARCHIVE ]
          </div>
        </div>

        <div className="project-grid">

          {/* Actual projects */}
          {projects.map((project, index) => (
            <article
              key={project.title}
              className="panel project-card"
              style={{ '--card-index': index }}
            >

              {/* System identification bar */}
              <div className="project-topline">
                <span className="project-index">
                  NO. {String(index + 1).padStart(3, '0')}
                </span>

                <span className="project-classification">
                  <span className="project-status-dot" />
                  PROJECT RECORD
                </span>
              </div>

              {/* Screenshot preview */}
              <div className="project-visual">
                {project.image ? (
                  <img
                    className="project-shot"
                    src={project.image}
                    alt={`Screenshot of ${project.title}`}
                  />
                ) : (
                  <div
                    className="project-shot project-shot--empty"
                    aria-hidden="true"
                  >
                    <Icon name="image" size={30} />
                    <span>VISUAL DATA UNAVAILABLE</span>
                  </div>
                )}

                {/* Animated HUD overlay */}
                <div className="project-visual-overlay">
                  <span>VISUAL PREVIEW</span>
                  <span>SYS_{String(index + 1).padStart(3, '0')}</span>
                </div>

                <div className="project-scanline" aria-hidden="true" />
              </div>

              {/* Project information */}
              <div className="project-body">

                <div className="project-system-label">
                  PROJECT INFORMATION // ACCESS GRANTED
                </div>

                <h3 className="project-title">
                  {project.title}
                </h3>

                <p className="project-text">
                  {project.description}
                </p>

                {/* Technologies */}
                <div className="project-tech-section">
                  <span className="project-info-label">
                    TECHNOLOGIES / SKILLS
                  </span>

                  <ul className="project-tags" aria-label="Tags">
                    {project.tags.map((tag) => (
                      <li key={tag} className="chip">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Project links */}
                <div className="project-links">
                  {project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>LIVE DEMO</span>
                      <Icon name="external-link" size={14} />
                    </a>
                  ) : (
                    <span className="project-link-disabled">
                      LIVE DEMO UNAVAILABLE |
                    </span>
                  )}

                  {project.codeUrl ? (
                    <a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>SOURCE CODE</span>
                      <Icon name="github" size={14} />
                    </a>
                  ) : (
                    <span className="project-link-disabled">
                      SOURCE UNAVAILABLE
                    </span>
                  )}
                </div>

              </div>

              {/* Decorative system corner brackets */}
              <div className="project-card-corners" aria-hidden="true" />
            </article>
          ))}

          {/* Locked project slots */}
          {Array.from({ length: lockedProjectSlots }, (_, i) => (
            <div
              key={`locked-${i}`}
              className="panel locked project-locked"
            >
              <div className="locked-topline">
                <span>NO. {String(projects.length + i + 1).padStart(3, '0')}</span>
                <span>LEVEL UP NEEDED</span>
              </div>

              <div className="locked-content">
                <div className="locked-icon">
                  <Icon name="lock" size={34} />
                </div>

                <p className="project-locked-title">
                  PROJECT SLOT LOCKED
                </p>

                <p className="project-locked-description">
                  Level up to unlock more Projects.
                </p>

                <div className="locked-progress">
                  <span />
                </div>

                <span className="locked-footer">
                  STATUS: AWAITING UNLOCK
                </span>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  )
}
