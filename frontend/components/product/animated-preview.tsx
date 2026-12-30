'use client'

import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { getAnimatedSceneRenderer } from '@/components/layouts/registry'
import type { AnimatedLayoutKey } from '@/lib/templates/layout-keys'
import type { InvitationContent } from '@/lib/invitations/model'
import { getAnimatedSceneText } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

const aspects = [
  { label: '9:16', value: 'aspect-[9/16] max-h-[640px]', note: 'Stories & WhatsApp status' },
  { label: '1:1', value: 'aspect-square max-h-[560px]', note: 'Feed posts' },
  { label: '16:9', value: 'aspect-video', note: 'Email & YouTube' },
]

export function AnimatedPreview({
  image,
  layoutKey,
  scenes,
  duration,
  content,
  locale,
  light,
  paletteColors,
  headingFont,
  bodyFont,
  hasMusic = false,
}: {
  image: string
  layoutKey: AnimatedLayoutKey | string
  scenes: string[]
  duration: number
  content: InvitationContent
  locale: string
  light?: boolean
  paletteColors?: string[]
  headingFont?: string
  bodyFont?: string
  hasMusic?: boolean
}) {
  const [playing, setPlaying] = useState(true)
  const [aspect, setAspect] = useState(0)
  const [t, setT] = useState(0)
  const resetKey = `${image}|${scenes.join(',')}|${duration}|${layoutKey}`
  const [lastResetKey, setLastResetKey] = useState(resetKey)
  if (lastResetKey !== resetKey) {
    setLastResetKey(resetKey)
    setT(0)
  }
  const sceneLen = duration / scenes.length
  const scene = Math.min(scenes.length - 1, Math.floor(t / sceneLen))
  const copy = getAnimatedSceneText(content, scene, locale)
  const ink = light ? paletteColors?.[1] : paletteColors?.[2]
  const renderScene = getAnimatedSceneRenderer(layoutKey)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((v) => (v + 0.1 >= duration ? 0 : v + 0.1)), 100)
    return () => clearInterval(id)
  }, [playing, duration])

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-2xl bg-foreground shadow-2xl ring-1 ring-background/10 transition-all duration-500',
          aspects[aspect].value,
          aspect === 0 && 'max-w-[360px]',
          aspect === 1 && 'max-w-[560px]',
        )}
      >
        <div key={scene} className="absolute inset-0">
          {renderScene({
            image,
            sceneIndex: scene,
            sceneName: scenes[scene] ?? `Scene ${scene + 1}`,
            sceneCount: scenes.length,
            copy,
            light: Boolean(light),
            ink,
            paletteColors: paletteColors ?? [],
            headingFont,
            bodyFont,
            playing,
          })}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-foreground/80 to-transparent p-4 pt-10 text-background">
          <div className="flex gap-1" aria-hidden="true">
            {scenes.map((s, i) => {
              const pct = Math.max(0, Math.min(1, (t - i * sceneLen) / sceneLen))
              return (
                <span key={s} className="h-0.5 flex-1 overflow-hidden rounded-full bg-background/30">
                  <span className="block h-full bg-gold" style={{ width: `${pct * 100}%` }} />
                </span>
              )
            })}
          </div>
          <div className="flex items-center justify-between text-xs">
            <span>
              Scene {scene + 1} · {scenes[scene]}
            </span>
            <span className="tabular-nums">
              0:{String(Math.floor(t)).padStart(2, '0')} / 0:{String(duration).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="flex size-11 items-center justify-center rounded-full bg-background text-foreground"
        >
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4 fill-current" aria-hidden="true" />}
          <span className="sr-only">{playing ? 'Pause preview' : 'Play preview'}</span>
        </button>
        <button
          type="button"
          onClick={() => setT(0)}
          className="flex size-11 items-center justify-center rounded-full border border-background/20 text-background"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="sr-only">Restart preview</span>
        </button>
        <div role="group" aria-label="Preview aspect ratio" className="ml-2 flex rounded-full border border-background/20 p-1">
          {aspects.map((a, i) => (
            <button
              key={a.label}
              type="button"
              aria-pressed={aspect === i}
              title={a.note}
              onClick={() => setAspect(i)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs text-background transition-colors',
                aspect === i && 'bg-background text-foreground',
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-background/50">
        {aspects[aspect].note} · Motion mockup only. No video file is rendered
        {hasMusic ? '; a music track is included in this template but audio playback is not connected.' : ', and this template has no music.'}
      </p>
    </div>
  )
}
