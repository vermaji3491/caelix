'use client'

import { useEffect, useState } from 'react'

export function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const initial = window.setTimeout(() => setNow(Date.now()), 0)
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.clearTimeout(initial)
      clearInterval(id)
    }
  }, [])

  const diff = Math.max(0, new Date(target).getTime() - (now ?? 0))
  const parts = [
    ['Days', Math.floor(diff / 86_400_000)],
    ['Hours', Math.floor(diff / 3_600_000) % 24],
    ['Minutes', Math.floor(diff / 60_000) % 60],
    ['Seconds', Math.floor(diff / 1000) % 60],
  ] as const

  return (
    <div className="flex gap-4 md:gap-8" role="timer" aria-label="Time until the wedding">
      {parts.map(([label, v]) => (
        <div key={label} className="flex flex-col items-center">
          <span className="font-serif text-4xl tabular-nums md:text-5xl">{now === null ? '–' : String(v).padStart(2, '0')}</span>
          <span className="text-[10px] tracking-[0.25em] uppercase opacity-70">{label}</span>
        </div>
      ))}
    </div>
  )
}

export function LocalTime({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string | null>(null)
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return
    const t = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', weekday: 'short', timeZoneName: 'short' }).format(new Date(iso))
    const id = window.setTimeout(() => setLabel(t), 0)
    return () => window.clearTimeout(id)
  }, [iso])
  if (!label) return null
  return <span className="text-xs text-muted-foreground">Your time: {label}</span>
}
