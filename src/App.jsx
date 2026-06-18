import { useState, useEffect, useRef } from 'react'

const projects = [
  {
    id: 1,
    name: 'Split The Bill',
    tag: 'Live project',
    desc: 'A clean, fast bill-splitting tool. Add people, set tips, split equally or custom — copy the breakdown straight to WhatsApp. Built for Digital Heroes.',
    icon: '💸',
    stack: ['React', 'Vite', 'CSS'],
    live: 'https://splitex-bill-spliting-app.vercel.app',
    github: 'https://github.com/saksham3123/splitex---bill-spliting-app',
    featured: true,
    dh: true,
  },
  {
    id: 2,
    name: 'Spotify Clone',
    tag: 'Personal project',
    desc: 'Full-featured Spotify UI clone with music playback, playlist management, and a pixel-perfect recreation of the Spotify interface.',
    icon: '🎵',
    stack: ['React', 'CSS', 'Web Audio API'],
    live: 'https://music-player-spotify-clone-beta.vercel.app/',
    github: 'https://github.com/saksham3123/Music-Player-Spotify-clone-',
    featured: false,
  },
  {
    id: 3,
    name: 'Realtime Chat App',
    tag: 'Personal project',
    desc: 'Live messaging application with rooms, real-time updates, and user presence indicators.',
    icon: '💬',
    stack: ['React', 'Node.js', 'Socket.io'],
    github: 'https://github.com/saksham3123/nexuschat',
    featured: false,
  },
  {
    id: 4,
    name: 'Multilink Manager',
    tag: 'Personal project',
    desc: 'A smart link organizer to save, tag, and manage all your URLs in one clean dashboard. Quickly search and access your links anytime.',
    icon: '🗂️',
    stack: ['React', 'Node.js', 'MongoDB'],
    github: 'https://github.com/saksham3123/Multi-Link-Profile-Manager',
    featured: false,
  },
  {
    id: 5,
    name: 'URL Shortener',
    tag: 'Personal project',
    desc: 'Generate clean, shareable short links from long URLs. Track each link\'s usage and manage them all from a minimal dashboard.',
    icon: '✂️',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    github: 'https://github.com/saksham3123/URL-Shortner-',
    featured: false,
  },
]

function useIntersection(ref) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.12 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref])
  return visible
}

function FadeIn({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const visible = useIntersection(ref)
  return (
    <div
      ref={ref}
      className={`fade-in ${visible ? 'visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export default function App() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'light'
    setTheme(saved)
    document.documentElement.setAttribute('data-theme', saved)
  }, [])

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('theme', next)
  }

  return (
    <>
      {/* NAV */}
      <nav>
        <div className="nav-inner">
          <a href="#hero" className="nav-logo">S.</a>
          <ul className="nav-links">
            <li><a href="#about">About</a></li>
            <li><a href="#projects">Projects</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
          <button className="theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="hero">
        <p className="hero-eyebrow">BTech CSE · KIET Group of Institutions</p>
        <h1 className="hero-title">
          I build things<br />
          for the <span className="accent-word">web.</span>
        </h1>
        <p className="hero-sub">
          Full-stack developer in my final year, turning ideas into fast, clean, and useful products — from real-time apps to tools people actually use.
        </p>
        <div className="hero-cta">
          <a href="#projects" className="btn-primary">See my work →</a>
          <a href="#contact" className="btn-secondary">Get in touch</a>
        </div>
        <div className="hero-scroll">
          <div className="scroll-line" />
          Scroll
        </div>
      </section>

      <div className="section-divider" />

      {/* ABOUT */}
      <section id="about">
        <div className="about-grid">
          <div>
            <FadeIn>
              <p className="section-eyebrow">About me</p>
              <h2 className="section-title">Developer,<br />problem solver.</h2>
              <p className="about-text">
                I'm Saksham, a 4th year BTech CSE student at KIET Group of Institutions. I build full-stack web applications — from real-time chat systems to productivity tools and clones of apps I love.
              </p>
              <p className="about-text">
                I enjoy shipping products that are fast, minimal, and genuinely useful. Every project I build, I build it because I wanted something like it myself.
              </p>
            </FadeIn>
            <FadeIn delay={100}>
              <div className="about-stats">
                <div className="stat-card">
                  <div className="stat-number">4th</div>
                  <div className="stat-label">Year BTech CSE</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">4+</div>
                  <div className="stat-label">Projects built</div>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={150}>
            <div>
              <p className="section-eyebrow" style={{ marginBottom: '20px' }}>Tech stack</p>
              <div className="skills-grid">
                {['React', 'Node.js', 'JavaScript', 'Socket.io', 'MongoDB', 'Express', 'HTML & CSS', 'Git & GitHub', 'Vite', 'REST APIs'].map(s => (
                  <span key={s} className="skill-pill">{s}</span>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <div className="section-divider" />

      {/* PROJECTS */}
      <section id="projects" className="projects-section">
        <FadeIn>
          <div className="projects-header">
            <p className="section-eyebrow">Projects</p>
            <h2 className="section-title">Things I've shipped.</h2>
            <p className="projects-sub">Each one built because I wanted it — not just to practice.</p>
          </div>
        </FadeIn>

        <div className="projects-grid">
          {projects.map((p, i) => (
            <FadeIn key={p.id} delay={i * 80}>
              <div className={`project-card ${p.featured ? 'featured' : ''}`}>
                <div className="project-icon">{p.icon}</div>
                <span className="project-tag">{p.tag}</span>
                <h3 className="project-name">{p.name}</h3>
                <p className="project-desc">{p.desc}</p>
                <div className="stack-pills">
                  {p.stack.map(t => <span key={t} className="stack-pill">{t}</span>)}
                </div>
                <div className="project-links">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="project-link">
                      ↗ Live demo
                    </a>
                  )}
                  <a href={p.github} target="_blank" rel="noreferrer" className="project-link">
                    ⌥ GitHub
                  </a>
                  {p.dh && (
                    <a href="https://digitalheroesco.com" target="_blank" rel="noreferrer" className="project-link">
                      Built for Digital Heroes
                    </a>
                  )}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <div className="section-divider" />

      {/* CONTACT */}
      <section id="contact">
        <FadeIn>
          <div className="contact-wrapper">
            <p className="section-eyebrow">Contact</p>
            <h2 className="section-title">Let's work<br />together.</h2>
            <p className="about-text">
              I'm open to internships, freelance projects, and full-time opportunities. If you have something interesting, reach out.
            </p>
            <a href="mailto:saksham648@gmail.com" className="contact-email">
              saksham648@gmail.com
            </a>
            <div className="social-links">
              <a href="https://github.com/saksham3123" target="_blank" rel="noreferrer" className="social-link">
                ⌥ GitHub
              </a>
              <a href="https://www.linkedin.com/in/saksham31203" target="_blank" rel="noreferrer" className="social-link">
                in LinkedIn
              </a>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* FOOTER */}
      <footer>
        <span className="footer-text">© 2025 Saksham · KIET Group of Institutions</span>
        <span className="footer-text">saksham648@gmail.com</span>
      </footer>
    </>
  )
}
