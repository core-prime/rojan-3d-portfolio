import React, { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolioData';
import { retroAudio } from '../utils/retroAudio';
import SnakeGame from './SnakeGame';

const DESKTOP_ICONS = [
  { id: 'showcase', label: 'My Showcase', glyph: '🖥️' },
  { id: 'about', label: 'About Me', glyph: '👤' },
  { id: 'projects', label: 'Projects (7)', glyph: '📁' },
  { id: 'experience', label: 'Experience', glyph: '💼' },
  { id: 'contact', label: 'Contact & CV', glyph: '✉️' },
  { id: 'snake', label: 'Pixel Snake', glyph: '🐍' },
];

export default function RojanOS({ onBackToDesk }) {
  const [openWindows, setOpenWindows] = useState(['showcase']);
  const [activeWindow, setActiveWindow] = useState('showcase');
  const [showcaseTab, setShowcaseTab] = useState('HOME');
  const [projectFilter, setProjectFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(PORTFOLIO.projects[0]);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const openApp = (id) => {
    retroAudio.openWindow();
    setStartMenuOpen(false);
    if (id === 'about' || id === 'projects' || id === 'experience' || id === 'contact') {
      if (!openWindows.includes('showcase')) {
        setOpenWindows((w) => [...w, 'showcase']);
      }
      setActiveWindow('showcase');
      setShowcaseTab(id.toUpperCase());
      return;
    }
    if (!openWindows.includes(id)) {
      setOpenWindows((w) => [...w, id]);
    }
    setActiveWindow(id);
  };

  const closeApp = (id) => {
    retroAudio.closeWindow();
    setOpenWindows((w) => {
      const next = w.filter((item) => item !== id);
      if (activeWindow === id) {
        setActiveWindow(next[next.length - 1] || null);
      }
      return next;
    });
  };

  const filteredProjects =
    projectFilter === 'All'
      ? PORTFOLIO.projects
      : PORTFOLIO.projects.filter((p) => p.category === projectFilter);

  return (
    <div className="os-frame">

      <div className="os-screen" onClick={() => setStartMenuOpen(false)}>
        {/* Desktop Icons */}
        <div className="os-desktop-icons">
          {DESKTOP_ICONS.map((icon) => (
            <button
              key={icon.id}
              type="button"
              className="os-icon-btn"
              onDoubleClick={() => openApp(icon.id)}
              onClick={() => openApp(icon.id)}
            >
              <span className="os-icon-glyph">{icon.glyph}</span>
              <span className="os-icon-label">{icon.label}</span>
            </button>
          ))}
        </div>

        {/* Main Showcase Window */}
        {openWindows.includes('showcase') && (
          <div
            className={`os-window os-window-main ${
              activeWindow === 'showcase' ? 'is-active' : ''
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setActiveWindow('showcase');
            }}
          >
            <div className="os-titlebar">
              <span>🖥️ RojanOS — {PORTFOLIO.name} Portfolio</span>
              <div className="os-titlebar-controls">
                <button
                  type="button"
                  aria-label="Close"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeApp('showcase');
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="os-menubar">
              {['HOME', 'ABOUT', 'PROJECTS', 'EXPERIENCE', 'CONTACT'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`os-nav-tab ${showcaseTab === tab ? 'is-selected' : ''}`}
                  onClick={() => {
                    retroAudio.click();
                    setShowcaseTab(tab);
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="os-window-body">
              {showcaseTab === 'HOME' && (
                <div className="os-page">
                  <div className="os-hero-badge">
                    <span className="status-dot" /> {PORTFOLIO.availability}
                  </div>
                  <h1 className="os-h1">{PORTFOLIO.name}</h1>
                  <p className="os-role">{PORTFOLIO.role}</p>
                  <p className="os-lead">{PORTFOLIO.tagline}</p>
                  <p className="os-text">{PORTFOLIO.heroBio}</p>

                  <div className="os-meta-row">
                    <span>📍 {PORTFOLIO.location}</span>
                    <span>⭐ {PORTFOLIO.experienceBadge}</span>
                    <span>🗣️ {PORTFOLIO.languages.join(' · ')}</span>
                  </div>

                  <div className="os-cta-row">
                    <button
                      type="button"
                      className="win-btn primary"
                      onClick={() => {
                        retroAudio.click();
                        setShowcaseTab('PROJECTS');
                      }}
                    >
                      Explore 7 Selected Works →
                    </button>
                    <button
                      type="button"
                      className="win-btn"
                      onClick={() => openApp('snake')}
                    >
                      🐍 Play Pixel Snake
                    </button>
                  </div>

                  <h3 className="os-h3">Featured Highlights</h3>
                  <div className="os-cards-3">
                    <div
                      className="os-mini-card"
                      onClick={() => {
                        setSelectedProject(PORTFOLIO.projects[4]);
                        setShowcaseTab('PROJECTS');
                      }}
                    >
                      <small>01 / Brand Identity</small>
                      <strong>Quor House Roastery</strong>
                    </div>
                    <div
                      className="os-mini-card"
                      onClick={() => {
                        setSelectedProject(PORTFOLIO.projects[1]);
                        setShowcaseTab('PROJECTS');
                      }}
                    >
                      <small>02 / Product Concept</small>
                      <strong>Nanora Childcare</strong>
                    </div>
                    <div
                      className="os-mini-card"
                      onClick={() => {
                        setSelectedProject(PORTFOLIO.projects[2]);
                        setShowcaseTab('PROJECTS');
                      }}
                    >
                      <small>03 / Mobile UI/UX</small>
                      <strong>Nexora Travel Planner</strong>
                    </div>
                  </div>
                </div>
              )}

              {showcaseTab === 'ABOUT' && (
                <div className="os-page">
                  <blockquote className="os-quote">“{PORTFOLIO.quote}”</blockquote>
                  {PORTFOLIO.aboutParagraphs.map((p, idx) => (
                    <p key={idx} className="os-text">
                      {p}
                    </p>
                  ))}

                  <h3 className="os-h3">Core Design Pillars</h3>
                  <div className="os-cards-3">
                    {PORTFOLIO.pillars.map((pillar) => (
                      <div key={pillar.num} className="os-mini-card static">
                        <small>{pillar.num}</small>
                        <strong>{pillar.title}</strong>
                        <p>{pillar.desc}</p>
                      </div>
                    ))}
                  </div>

                  <h3 className="os-h3">Services &amp; Capabilities</h3>
                  <div className="os-services">
                    {PORTFOLIO.services.map((srv) => (
                      <div key={srv.code} className="os-service-card">
                        <small>{srv.code}</small>
                        <strong>{srv.title}</strong>
                        <p>{srv.desc}</p>
                        <ul>
                          {srv.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showcaseTab === 'PROJECTS' && (
                <div className="os-page os-projects-layout">
                  <div className="os-projects-list">
                    <div className="os-filter-bar">
                      {['All', 'UI/UX Design', 'Brand Identity'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`win-btn ${projectFilter === cat ? 'primary' : ''}`}
                          onClick={() => {
                            retroAudio.click();
                            setProjectFilter(cat);
                          }}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="os-project-items">
                      {filteredProjects.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          className={`os-project-row ${
                            selectedProject?.id === proj.id ? 'is-selected' : ''
                          }`}
                          onClick={() => {
                            retroAudio.click();
                            setSelectedProject(proj);
                          }}
                        >
                          <span className="proj-num">{proj.num}</span>
                          <div>
                            <strong>{proj.title}</strong>
                            <small>
                              {proj.year} · {proj.type}
                            </small>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedProject && (
                    <div className="os-project-detail">
                      <div
                        className="os-project-banner"
                        style={{ borderLeftColor: selectedProject.accent }}
                      >
                        <small>
                          {selectedProject.num} // {selectedProject.type} ({selectedProject.year})
                        </small>
                        <h2>{selectedProject.title}</h2>
                        <em>“{selectedProject.quote}”</em>
                      </div>

                      {selectedProject.image && (
                        <div style={{ marginBottom: '14px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #d1d5db' }}>
                          <img
                            src={selectedProject.image}
                            alt={selectedProject.title}
                            style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' }}
                          />
                        </div>
                      )}

                      <div className="os-detail-meta">
                        <span>
                          <strong>Role:</strong> {selectedProject.role}
                        </span>
                        <span>
                          <strong>Tools:</strong> {selectedProject.tools}
                        </span>
                      </div>

                      <p className="os-text">{selectedProject.summary}</p>

                      <h4 className="os-h4">Key Deliverables</h4>
                      <ul className="os-deliverables">
                        {selectedProject.deliverables.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>

                      <div className="os-tags">
                        {selectedProject.tags.map((tag) => (
                          <span key={tag} className="os-tag">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {selectedProject.links.length > 0 && (
                        <div className="os-links-row">
                          {selectedProject.links.map((lnk) => (
                            <a
                              key={lnk.url}
                              href={lnk.url}
                              target="_blank"
                              rel="noreferrer"
                              className="win-btn primary"
                            >
                              {lnk.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {showcaseTab === 'EXPERIENCE' && (
                <div className="os-page">
                  <h3 className="os-h3">Work Experience</h3>
                  {PORTFOLIO.experience.map((exp) => (
                    <div key={exp.company} className="os-exp-card">
                      <div className="os-exp-head">
                        <strong>
                          {exp.role} — {exp.company}
                        </strong>
                        <span>
                          {exp.period} · {exp.location}
                        </span>
                      </div>
                      <ul>
                        {exp.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <h3 className="os-h3">Education &amp; Training</h3>
                  {PORTFOLIO.education.map((edu) => (
                    <div key={edu.title} className="os-exp-card">
                      <div className="os-exp-head">
                        <strong>{edu.title}</strong>
                        <span>{edu.period}</span>
                      </div>
                      <small>{edu.institution}</small>
                      <p className="os-text">{edu.details}</p>
                    </div>
                  ))}

                  <h3 className="os-h3">Skills &amp; Toolstack</h3>
                  <div className="os-skills-grid">
                    {Object.entries(PORTFOLIO.skills).map(([group, items]) => (
                      <div key={group} className="os-skill-box">
                        <strong>{group}</strong>
                        <div className="os-tags">
                          {items.map((item) => (
                            <span key={item} className="os-tag">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showcaseTab === 'CONTACT' && (
                <div className="os-page">
                  <h2 className="os-h2">Let&apos;s Work Together</h2>
                  <p className="os-text">
                    {PORTFOLIO.availability}. Open to full-time roles, freelance collaborations,
                    and UI/UX design challenges.
                  </p>

                  <div className="os-contact-grid">
                    <a href={`mailto:${PORTFOLIO.contact.email}`} className="os-contact-card">
                      <span>✉️ Email</span>
                      <strong>{PORTFOLIO.contact.email}</strong>
                    </a>
                    <a
                      href={PORTFOLIO.contact.behance}
                      target="_blank"
                      rel="noreferrer"
                      className="os-contact-card"
                    >
                      <span>🎨 Behance</span>
                      <strong>behance.net/rojanroy1 ↗</strong>
                    </a>
                    <a
                      href={PORTFOLIO.contact.creativeCv}
                      target="_blank"
                      rel="noreferrer"
                      className="os-contact-card"
                    >
                      <span>📄 Creative Visual CV</span>
                      <strong>Download PDF ↗</strong>
                    </a>
                    <a
                      href={PORTFOLIO.contact.atsCv}
                      target="_blank"
                      rel="noreferrer"
                      className="os-contact-card"
                    >
                      <span>📋 ATS-Friendly Resume</span>
                      <strong>Download PDF ↗</strong>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Playable Pixel Snake Window */}
        {openWindows.includes('snake') && (
          <div
            className={`os-window os-window-snake ${
              activeWindow === 'snake' ? 'is-active' : ''
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setActiveWindow('snake');
            }}
          >
            <div className="os-titlebar">
              <span>🐍 PixelSnake.exe</span>
              <div className="os-titlebar-controls">
                <button
                  type="button"
                  aria-label="Close"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeApp('snake');
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="os-window-body">
              <SnakeGame />
            </div>
          </div>
        )}

        {/* Start Menu */}
        {startMenuOpen && (
          <div className="os-start-menu" onClick={(e) => e.stopPropagation()}>
            <div className="os-start-sidebar">ROJAN OS 95</div>
            <div className="os-start-items">
              {DESKTOP_ICONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openApp(item.id)}
                >
                  <span>{item.glyph}</span> {item.label}
                </button>
              ))}
              <hr />
              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  onBackToDesk();
                }}
              >
                <span>🔌</span> Zoom Out to 3D Desk
              </button>
            </div>
          </div>
        )}

        {/* Taskbar */}
        <div className="os-taskbar" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`os-start-btn ${startMenuOpen ? 'is-open' : ''}`}
            onClick={() => {
              retroAudio.click();
              setStartMenuOpen((s) => !s);
            }}
          >
            🪟 Start
          </button>

          <div className="os-task-list">
            {openWindows.map((winId) => (
              <button
                key={winId}
                type="button"
                className={`os-task-btn ${activeWindow === winId ? 'is-active' : ''}`}
                onClick={() => {
                  retroAudio.click();
                  setActiveWindow(winId);
                }}
              >
                {winId === 'showcase' ? '🖥️ My Showcase' : '🐍 PixelSnake.exe'}
              </button>
            ))}
          </div>

          <div className="os-tray">{clock}</div>
        </div>
      </div>
    </div>
  );
}
