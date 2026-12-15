import { GlassSurface } from './GlassSurface'
import { useRef, useState } from 'react'
import { lookup, shipments } from './tracking'
import './tracking.css'

function Pacific({ delivered }: { delivered: boolean }) {
  return (
    <GlassSurface className="pacific" aria-label="Pacific shipping route">
      <strong>Pacific route</strong>
      <svg
        viewBox="0 0 800 360"
        role="img"
        aria-label="Shanghai to Los Angeles"
      >
        <defs>
          <pattern
            id="map-grid"
            width="80"
            height="72"
            patternUnits="userSpaceOnUse"
          >
            <path d="M80 0H0V72" stroke="#fff" opacity=".22" fill="none" />
          </pattern>
        </defs>
        <rect width="800" height="360" fill="url(#map-grid)" />
        <image href="/pacific.svg" width="800" height="360" opacity=".68" />
        <path
          d="M166 164 C264 194 316 98 424 98 S580 164 646 152"
          fill="none"
          stroke="white"
          strokeWidth="4"
        />
        <circle cx="166" cy="164" r="8" fill="white" />
        <circle cx="646" cy="152" r="8" fill="white" />
        <g transform={delivered ? 'translate(646 152)' : 'translate(424 98)'}>
          <circle r="49" fill="#ffffff1c" stroke="#fff9" className="sonar" />
          <circle r="30" fill="#127bcf" stroke="#fff9" />
          <path d="M-18 2H19L12 12H-11ZM-13 0V-12H-6V-6H14V0Z" fill="white" />
        </g>
      </svg>
      <span>Shanghai</span>
      <span>Los Angeles</span>
    </GlassSurface>
  )
}
export function Technology() {
  const [shipment, setShipment] = useState(shipments[0]!)
  const [message, setMessage] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const delivered = shipment.stage === 3
  return (
    <section id="technology">
      <div className="scene tech">
        <img alt="" className="stack" src="/stack.webp" loading="lazy" />
        <div className="track-copy">
          <p>Technology</p>
          <h2>
            Track your
            <br />
            shipment
          </h2>
          <button
            className="action"
            onClick={() => {
              setMessage('')
              dialog.current?.showModal()
              field.current?.focus()
            }}
          >
            Enter tracking ID <span>↗</span>
          </button>
          <dl className="metrics">
            {[
              ['20,480', 'Active shipments'],
              ['98.7%', 'On-time delivery'],
              ['120+', 'Countries'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="track-visual">
          <Pacific delivered={delivered} />
          <GlassSurface className="ticket" aria-live="polite">
            <div>
              Demo · #{shipment.id}
              <b>{delivered ? 'Delivered' : 'In transit'}</b>
            </div>
            <ol>
              {[
                'Picked up',
                'Departed',
                'In transit',
                delivered ? 'Delivered' : 'Expected',
              ].map((name, i) => (
                <li className={i <= shipment.stage ? 'passed' : ''} key={name}>
                  {name}
                  <small>{shipment.dates[i]}</small>
                </li>
              ))}
            </ol>
            <div>
              {shipment.cargo}
              <span>Shanghai → Los Angeles</span>
            </div>
          </GlassSurface>
        </div>
        <dialog
          className="lookup"
          ref={dialog}
          aria-labelledby="tracking-title"
        >
          <button
            className="dismiss"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <h3 id="tracking-title">Track a shipment</h3>
          <p>Demo tracking only. Choose a sample ID or enter it below.</p>
          {shipments.map(({ id }) => (
            <button
              className="sample"
              key={id}
              onClick={() => {
                field.current!.value = id
                setMessage('')
                field.current?.focus()
              }}
            >
              {id}
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const result = lookup(field.current!.value)
              if (!result) {
                setMessage('Shipment not found. Try one of the sample IDs.')
                return
              }
              setShipment(result)
              dialog.current?.close()
            }}
          >
            <label>
              Tracking ID
              <input
                ref={field}
                required
                maxLength={24}
                onChange={() => setMessage('')}
              />
            </label>
            <p role="alert">{message}</p>
            <button className="action">
              Track shipment <span>→</span>
            </button>
          </form>
        </dialog>
      </div>
    </section>
  )
}
