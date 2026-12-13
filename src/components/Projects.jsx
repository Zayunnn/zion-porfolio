import { projects, lockedProjectSlots } from '../data.js'
import Icon from './Icons.jsx'
import './Projects.css'

export default function Projects() {
  return (
    <section id="projects" className="band">
      <div className="section">
        <h2 className="section-title">Featured projects</h2>

        <div className="project-grid">
          {projects.map((project) => (
            <article key={project.title} className="panel project-card">
              {/* Show the screenshot if there is one, otherwise a placeholder */}
              {project.image ? (
                <img className="project-shot" src={project.image} alt={`Screenshot of ${project.title}`} />
              ) : (
                <div className="project-shot project-shot--empty" aria-hidden="true">
                  Screenshot coming soon
                </div>
              )}

              <div className="project-body">
                <h3 className="project-title">{project.title}</h3>
                <p className="project-text">{project.description}</p>
                <ul className="project-tags" aria-label="Tags">
                  {project.tags.map((tag) => (
                    <li key={tag} className="chip">{tag}</li>
                  ))}
                </ul>

                {/* A real link only when there's a URL; otherwise plain "soon" text */}
                <div className="project-links">
                  {project.demoUrl ? (
                    <a href={project.demoUrl} target="_blank" rel="noreferrer">Live demo</a>
                  ) : (
                    <span>Live demo soon</span>
                  )}
                  {project.codeUrl ? (
                    <a href={project.codeUrl} target="_blank" rel="noreferrer">Code</a>
                  ) : (
                    <span>Code soon</span>
                  )}
                </div>
              </div>
            </article>
          ))}

          {/* Empty slots that "unlock" as new projects arrive */}
          {Array.from({ length: lockedProjectSlots }, (_, i) => (
            <div key={i} className="panel locked project-locked">
              <Icon name="lock" size={34} />
              <p className="project-locked-title">Project slot locked</p>
              <p>More projects coming soon.</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
