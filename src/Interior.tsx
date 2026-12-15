import { CloudTransition } from './Motion'
import { GlassSurface } from './GlassSurface'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './interior.css'

import {
  cities,
  estimate,
  modes,
  presets,
  type Mode,
  type Preset,
} from './estimate'

const services = [
  {
    mode: 'road',
    text: 'Door-to-door delivery for full and shared truckloads. Choose a pickup window, consolidate pallets and receive a signed delivery record at the destination.',
  },
  {
    mode: 'sea',
    text: 'Reserve a full container or share space for smaller loads. We coordinate terminal bookings, export documents and collection from the arrival port.',
  },
  {
    mode: 'air',
    text: 'Priority uplift for time-sensitive cargo. We check the next available departure, reserve space and arrange direct delivery from the airport.',
  },
  {
    mode: 'rail',
    text: 'Scheduled container trains for regular replenishment and industrial freight. Short road legs connect your warehouse to each rail terminal.',
  },
] as const

const extras = [
  {
    name: 'Warehousing',
    text: 'Store stock close to your customers. Our warehouse teams receive, inspect and label goods, then pick and dispatch individual orders.',
  },
  {
    name: 'Cargo Insurance',
    text: 'Request transit cover based on the declared value, route and packing method. Review exclusions and the claims process before choosing a policy.',
  },
  {
    name: 'Customs Support',
    text: 'Prepare commercial invoices and packing lists for clearance. Our brokers check commodity codes and flag missing permits ahead of arrival.',
  },
]

const jobs = [
  {
    name: 'Freight Coordinator',
    city: 'Singapore',
    text: 'Book vessel space, keep shipping documents current and coordinate handovers with port teams. You’ll need two years in freight operations and confidence working across time zones.',
  },
  {
    name: 'Supply Chain Analyst',
    city: 'Rotterdam',
    text: 'Compare carrier schedules and identify delays across our European network. Bring experience in SQL, forecasting and translating shipment data into clear operational decisions.',
  },
  {
    name: 'Client Support Specialist',
    city: 'Hamburg',
    text: 'Guide shippers through customs questions, schedule changes and delivery issues. You’ll use English and German daily and draw on experience in customer support.',
  },
]

type Inquiry = { topic: string; note: string }
type Panel =
  | { kind: 'estimate'; preset: Preset }
  | { kind: 'service'; name: string; text: string; mode?: Mode }
  | { kind: 'job'; name: string; text: string; city: string }

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M4 16 16 4M4 4h12v12" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function Stats() {
  return (
    <div className="hc-stats">
      <span>
        <b>120+</b>Countries
      </span>
      <span>
        <b>500+</b>Partners
      </span>
      <span>
        <b>98.7%</b>On time
      </span>
    </div>
  )
}

function Modal({
  close,
  children,
}: {
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return createPortal(
    <dialog
      className="hc-modal"
      ref={dialog}
      onCancel={close}
      aria-labelledby="hc-title"
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <div>
        <button className="hc-close" onClick={close} aria-label="Close dialog">
          ×
        </button>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}

type OnContact = (value: Inquiry) => void

function Estimate({ preset, contact }: { preset: Preset; contact: OnContact }) {
  const [result, setResult] = useState<
    ReturnType<typeof estimate> & { note?: string }
  >()
  return (
    <>
      <p className="hc-label">{preset.title}</p>
      <h3 id="hc-title">Estimate cost</h3>
      <p>Indicative demo rates in USD, excluding tax, duties and insurance.</p>
      <form
        className="hc-estimate"
        onChange={() => setResult(undefined)}
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const from = Number(data.get('from'))
          const to = Number(data.get('to'))
          const mode = data.get('mode') as Mode
          const kg = Number(data.get('kg'))
          const quote = estimate({ from, to, mode, kg })
          setResult({
            ...quote,
            note: `Please quote for ${kg} kg from ${cities[from]} to ${cities[to]} by ${mode}.`,
          })
        }}
      >
        {(['from', 'to'] as const).map((field) => (
          <label key={field}>
            {field === 'from' ? 'From' : 'To'}
            <select name={field} defaultValue={preset[field]}>
              {cities.map((city, i) => (
                <option value={i} key={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Transport
          <select name="mode" defaultValue={preset.mode}>
            {Object.entries(modes).map(([id, mode]) => (
              <option key={id} value={id}>
                {mode.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Weight (kg)
          <input
            type="number"
            step="any"
            min="1"
            max="20000"
            required
            name="kg"
            defaultValue={preset.kg}
          />
        </label>
        <button className="hc-pill">
          Calculate <Arrow />
        </button>
        <div role="status">
          {result &&
            (result.error || (
              <>
                <strong>
                  {result.price} · {result.time}
                </strong>
                <a
                  href="#contact"
                  onClick={() =>
                    contact({ topic: 'Freight quote', note: result.note! })
                  }
                >
                  Request a quote <Arrow />
                </a>
              </>
            ))}
        </div>
      </form>
    </>
  )
}

function Contact({ inquiry }: { inquiry: Inquiry }) {
  const [state, setState] = useState<'idle' | 'pending' | 'done'>('idle')
  const [draft, setDraft] = useState(inquiry)
  return (
    <div className="scene hc">
      <img className="hc-bg" src="/contact.webp" alt="" loading="lazy" />
      <div className="hc-contact-copy">
        <p className="hc-label">Contact</p>
        <h2>Get in touch</h2>
        <p>Ask about a shipment, a new route or a partnership.</p>
        <dl>
          <div>
            <dt>Email</dt>
            <dd>info@horizon.example</dd>
          </div>
          <div>
            <dt>Head office</dt>
            <dd>Singapore</dd>
          </div>
          <div>
            <dt>Office hours</dt>
            <dd>Mon–Fri, 09:00–18:00 SGT</dd>
          </div>
        </dl>
      </div>
      <GlassSurface className="hc-message">
        {state === 'done' ? (
          <div role="status">
            <h3>Demo complete</h3>
            <p>Your message passed validation. Nothing was sent or saved.</p>
            <button
              className="hc-pill"
              onClick={() => {
                setDraft({ topic: '', note: '' })
                setState('idle')
              }}
            >
              Write another message <Arrow />
            </button>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setState('pending')
              window.setTimeout(() => setState('done'), 650)
            }}
          >
            <h3>Send a message</h3>
            <input
              aria-label="Your name"
              placeholder="Your name"
              name="name"
              autoComplete="name"
              maxLength={100}
              pattern=".*\S.*"
              required
            />
            <input
              aria-label="Email address"
              placeholder="Email address"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              pattern=".+@.+\..+"
              required
            />
            <select
              aria-label="Inquiry type"
              name="topic"
              defaultValue={draft.topic}
              required
            >
              <option value="" disabled>
                Inquiry type
              </option>
              {[
                'General inquiry',
                'Freight quote',
                'Shipment support',
                'Partnership',
                'Careers',
              ].map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
            <textarea
              name="message"
              aria-label="Your message"
              placeholder="Your message"
              defaultValue={draft.note}
              required
              maxLength={2000}
              onInput={(event) =>
                event.currentTarget.setCustomValidity(
                  event.currentTarget.value.trim()
                    ? ''
                    : 'Please enter a message.',
                )
              }
            />
            <small>Demo only. No message will be sent or stored.</small>
            <button className="hc-pill" disabled={state === 'pending'}>
              {state === 'pending' ? 'Checking…' : 'Send message'} <Arrow />
            </button>
          </form>
        )}
      </GlassSurface>
      <footer>
        Horizon Cargo Solutions · Concept site · Illustrative data{' '}
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  )
}

export function Interior() {
  const [panel, setPanel] = useState<Panel>()
  const [inquiry, setInquiry] = useState({ topic: '', note: '', id: 0 })
  const contact: OnContact = (value) => {
    setInquiry((previous) => ({ ...value, id: previous.id + 1 }))
    setPanel(undefined)
  }
  const openEstimate = (preset: Preset) =>
    setPanel({ kind: 'estimate', preset })
  return (
    <>
      <CloudTransition />
      <section id="services">
        <div className="scene hc">
          <img className="hc-bg" src="/sky.webp" alt="" loading="lazy" />
          <div className="hc-intro">
            <h2>Freight services</h2>
            <p>
              Compare transport options for a single pallet or a full container.
            </p>
          </div>
          <div className="hc-offers">
            {services.map(({ mode, text }) => (
              <button
                key={mode}
                onClick={() =>
                  setPanel({
                    kind: 'service',
                    mode,
                    name: modes[mode].name,
                    text,
                  })
                }
              >
                <img alt="" src={`/${mode}.webp`} loading="lazy" />
                <strong>{modes[mode].name}</strong>
                <Arrow />
              </button>
            ))}
          </div>
          <div className="hc-extras">
            {extras.map((extra) => (
              <button
                key={extra.name}
                onClick={() => setPanel({ kind: 'service', ...extra })}
              >
                {extra.name}
                <Arrow />
              </button>
            ))}
          </div>
          <GlassSurface className="hc-custom">
            <h3>Need a custom route?</h3>
            <p>Combine transport and storage in one quote.</p>
            <a
              className="hc-pill"
              href="#contact"
              onClick={() => contact({ topic: 'Freight quote', note: '' })}
            >
              Get a quote <Arrow />
            </a>
          </GlassSurface>
        </div>
      </section>

      <CloudTransition />
      <section id="solutions">
        <div className="scene hc">
          <img className="hc-bg" src="/solutions.webp" alt="" loading="lazy" />
          <div className="hc-copy">
            <p className="hc-label">Business solutions</p>
            <h2>Plan your shipment</h2>
            <p>
              Choose an example below or enter your own route and cargo weight
              to estimate cost and delivery time.
            </p>
            <button
              className="hc-pill"
              onClick={() => openEstimate(presets[1])}
            >
              Estimate cost <Arrow />
            </button>
          </div>
          <div className="hc-industries">
            {presets.map((preset) => (
              <button key={preset.mode} onClick={() => openEstimate(preset)}>
                <span>{preset.title}</span>
                <small>
                  {cities[preset.from]} → {cities[preset.to]}
                </small>
                <Arrow />
              </button>
            ))}
          </div>
        </div>
      </section>

      <CloudTransition />
      <section id="about">
        <div className="scene hc">
          <img className="hc-bg" src="/about.webp" alt="" loading="lazy" />
          <div className="hc-copy">
            <p className="hc-label">About us</p>
            <h2>One global network</h2>
            <p>
              Based in Singapore, Horizon connects ports, warehouses and factory
              floors by road, sea, air and rail.
            </p>
            <p>
              Our mission is to make international shipping easier to manage,
              with one team responsible for every handover.
            </p>
          </div>
          <Stats />
        </div>
      </section>

      <CloudTransition />
      <section id="careers">
        <div className="scene hc">
          <img className="hc-bg" src="/careers.webp" alt="" loading="lazy" />
          <div className="hc-copy">
            <p className="hc-label">Careers</p>
            <h2>Work at Horizon</h2>
            <p>Join our operations, analytics and customer support teams.</p>
          </div>
          <div className="hc-jobs">
            <p className="hc-label">Open positions</p>
            {jobs.map((job) => (
              <button
                key={job.name}
                onClick={() => setPanel({ kind: 'job', ...job })}
              >
                <strong>{job.name}</strong>
                <span>{job.city}</span>
                <Arrow />
              </button>
            ))}
          </div>
        </div>
      </section>

      <CloudTransition />
      <section id="contact">
        <Contact inquiry={inquiry} key={inquiry.id} />
      </section>
      {panel && (
        <Modal key={panel.kind} close={() => setPanel(undefined)}>
          {panel.kind === 'estimate' ? (
            <Estimate preset={panel.preset} contact={contact} />
          ) : (
            <>
              <p className="hc-label">
                {panel.kind === 'job' ? 'Careers' : 'Our services'}
              </p>
              <h3 id="hc-title">{panel.name}</h3>
              {panel.kind === 'job' && (
                <strong>{panel.city} · Full time · Demo opening</strong>
              )}
              <p>{panel.text}</p>
              {panel.kind === 'job' ? (
                <a
                  className="hc-pill"
                  href="#contact"
                  onClick={() =>
                    contact({
                      topic: 'Careers',
                      note: `I’d like to apply for the ${panel.name} role in ${panel.city}. `,
                    })
                  }
                >
                  Apply now <Arrow />
                </a>
              ) : panel.mode ? (
                <button
                  className="hc-pill"
                  onClick={() =>
                    openEstimate(
                      presets.find((item) => item.mode === panel.mode)!,
                    )
                  }
                >
                  Estimate cost <Arrow />
                </button>
              ) : (
                <a
                  className="hc-pill"
                  href="#contact"
                  onClick={() =>
                    contact({
                      topic: 'General inquiry',
                      note: `I’d like to learn more about ${panel.name.toLowerCase()}. `,
                    })
                  }
                >
                  Contact us <Arrow />
                </a>
              )}
            </>
          )}
        </Modal>
      )}
    </>
  )
}
