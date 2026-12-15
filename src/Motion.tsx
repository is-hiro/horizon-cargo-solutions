import { useLayoutEffect, useRef } from 'react'
import './motion.css'

const assets = [4, 3, 2, 1]

export function CloudTransition() {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const bank = ref.current!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let nearby = false

    function update() {
      frame = 0
      const { top, bottom } = bank.getBoundingClientRect()
      const viewport = window.innerHeight
      const approach = Math.min(1, Math.max(0, top / viewport))
      // Keep the cloud bank dense through entry. Clear it only as the
      // next section advances into the viewport, including in reverse.
      const exit = Math.min(1, Math.max(0, 1 - bottom / viewport))
      const dissolve = exit ** 3
      bank.style.setProperty('--approach', String(approach))
      bank.style.setProperty('--exit', String(exit))
      bank.style.setProperty('--density', String(1 - dissolve))
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function stop() {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = 0
    }

    function observe() {
      if (!nearby || reduced.matches) {
        stop()
        return
      }
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      update()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting
        observe()
      },
      { rootMargin: '100px 0px' },
    )
    observer.observe(bank)
    reduced.addEventListener('change', observe)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', observe)
      stop()
    }
  }, [])

  return (
    <div ref={ref} className="flight-clouds" aria-hidden="true">
      <div className="cloud-viewport">
        {assets.map((asset) => (
          <img
            key={asset}
            alt=""
            src={`/cloud${asset}.webp`}
            draggable={false}
          />
        ))}
      </div>
    </div>
  )
}

export function revealCloudIntro() {
  const cover = document.querySelector<HTMLElement>('.cloud-intro')
  if (!cover || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  const cloudImages = Array.from(cover.querySelectorAll('img'), (image) =>
    image.decode(),
  )
  let deadline = 0
  const maxWait = new Promise<void>((resolve) => {
    deadline = window.setTimeout(resolve, 900)
  })
  void Promise.race([Promise.allSettled(cloudImages), maxWait]).then(() => {
    window.clearTimeout(deadline)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        cover.dataset.ready = ''
      }),
    )
  })
}
