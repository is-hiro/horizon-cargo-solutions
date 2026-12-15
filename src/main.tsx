import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'
import './base.css'
import { Interior } from './Interior'
import { CloudTransition, revealCloudIntro } from './Motion'
import { Technology } from './Technology'

const links = [
  'Technology',
  'Services',
  'Solutions',
  'About Us',
  'Careers',
  'Contact',
]
function Navigation() {
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(revealCloudIntro, [])
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main > section'))
    function update() {
      const current = sections.find(
        (el) =>
          el.getBoundingClientRect().bottom +
            (el.nextElementSibling?.clientHeight ?? 0) / 2 >
          innerHeight / 2,
      )
      if (current) setActive(current.id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <header
      className={'mast ' + (open ? 'expanded ' : '') + active}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <a className="brand" href="#home" onClick={() => setOpen(false)}>
        Horizon<small>Cargo Solutions</small>
      </a>
      <button
        ref={toggle}
        className="toggle"
        aria-expanded={open}
        aria-controls="sections"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close ×' : 'Menu ☰'}
      </button>
      <nav id="sections">
        {links.map((label) => {
          const id = label.split(' ')[0]!.toLowerCase()
          return (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          )
        })}
      </nav>
    </header>
  )
}
function Home() {
  return (
    <section id="home">
      <div className="scene hero">
        <div className="lift">
          <svg
            aria-hidden="true"
            viewBox="0 0 1536 1024"
            preserveAspectRatio="none"
          >
            <path
              d="M590 1024V0 M953 1024V0"
              stroke="#262730"
              strokeWidth="13"
              fill="none"
            />
            <path
              d="M590 1024V0 M953 1024V0"
              stroke="#90969a"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <img
            src="/lift.webp"
            width="1536"
            height="1024"
            onLoad={(event) =>
              event.currentTarget.parentElement?.classList.add('loaded')
            }
            fetchPriority="high"
            alt="Orange Horizon Cargo Solutions freight container suspended by crane cables"
          />
        </div>
        <div className="intro">
          <h1>
            Global freight.
            <br />
            One partner.
          </h1>
          <p>
            Door-to-door shipping by road, sea, air and rail, coordinated across
            120+ countries.
          </p>
          <div className="hero-actions">
            <a className="action" href="#solutions">
              Get a quote <span aria-hidden="true">↗</span>
            </a>
            <a className="track-link" href="#technology">
              Track shipment <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <a href="#services" className="down">
          <span aria-hidden="true">↓</span>Explore services
        </a>
      </div>
    </section>
  )
}
createRoot(document.getElementById('root')!).render(
  <>
    <Navigation />
    <main>
      <Home />
      <CloudTransition />
      <Technology />
      <Interior />
    </main>
  </>,
)
if (location.hash)
  requestAnimationFrame(() =>
    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: 'instant' }),
  )
