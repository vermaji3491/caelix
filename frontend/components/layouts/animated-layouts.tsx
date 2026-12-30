import Image from 'next/image'
import type { PreviewText } from '@/lib/invitations/preview-content'
import { cn } from '@/lib/utils'

export interface AnimatedSceneRenderProps {
  image: string
  sceneIndex: number
  sceneName: string
  sceneCount: number
  copy: PreviewText
  light: boolean
  ink?: string
  paletteColors: string[]
  headingFont?: string
  bodyFont?: string
  playing?: boolean
}

/** Shared Ken Burns artwork layer used by every scene composition. */
function SceneArtwork({ image, className, zoom = 'scale-125', playing = true }: { image: string; className?: string; zoom?: string; playing?: boolean }) {
  return (
    <Image
      src={image}
      alt=""
      fill
      sizes="(min-width: 1024px) 50vw, 100vw"
      className={cn(zoom, 'object-cover transition-transform duration-[3000ms]', playing && 'animate-kenburns', className)}
    />
  )
}

function SceneText({
  copy,
  headingFont,
  bodyFont,
  color,
  align = 'center',
  className,
}: {
  copy: PreviewText
  headingFont?: string
  bodyFont?: string
  color?: string
  align?: 'center' | 'left'
  className?: string
}) {
  return (
    <div
      key={copy.title}
      className={cn('animate-rise flex flex-col gap-3 px-10', align === 'center' ? 'items-center text-center' : 'items-start text-left', className)}
      style={{ color }}
    >
      {copy.kicker && <p className="text-[11px] tracking-[0.3em] uppercase" style={{ fontFamily: bodyFont }}>{copy.kicker}</p>}
      <p className="font-serif text-5xl italic" style={{ fontFamily: headingFont }}>{copy.title}</p>
      {copy.subtitle && <p className="text-xs tracking-[0.2em] uppercase" style={{ fontFamily: bodyFont }}>{copy.subtitle}</p>}
      {copy.detail && <p className="max-w-[16em] text-xs leading-relaxed" style={{ fontFamily: bodyFont }}>{copy.detail}</p>}
    </div>
  )
}

// ———————————————————————————— anim-marigold-bloom ————————————————————————————
// Festive mehndi: marigold garland dots, warm bokeh, low-centred text.

function MarigoldBloomScene({ image, sceneIndex, sceneCount, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const [marigold, maroon, cream] = [paletteColors[0] ?? '#e39b1f', paletteColors[1] ?? '#a8431b', paletteColors[2] ?? '#fbf1db']
  const textColor = ink ?? (light ? paletteColors[1] : cream)
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} playing={playing} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20" aria-hidden="true" />
      {/* marigold garland dots */}
      <div className="absolute inset-x-0 top-0 flex justify-center gap-3 pt-5" aria-hidden="true">
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className="size-2.5 rounded-full"
            style={{ backgroundColor: i % 3 === 0 ? maroon : marigold, opacity: 0.9 - (i % 3) * 0.15 }}
          />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[16%] flex flex-col items-center">
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} className="[animation-delay:150ms]" />
      </div>
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.35em] uppercase" style={{ color: `${textColor}99`, fontFamily: bodyFont }} aria-hidden="true">
        {sceneIndex + 1} / {sceneCount}
      </span>
    </div>
  )
}

// ———————————————————————————— anim-palace-reveal ————————————————————————————
// Royal reveal: palace arch frame, ceremonial centred text.

function PalaceRevealScene({ image, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const [, gold, ivory] = [paletteColors[0] ?? '#1f4a37', paletteColors[1] ?? '#c9a24a', paletteColors[2] ?? '#f3ead6']
  const textColor = ink ?? (light ? paletteColors[1] : ivory)
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} zoom="scale-110" playing={playing} />
      <div className="absolute inset-0 bg-foreground/25" aria-hidden="true" />
      {/* arch frame */}
      <div className="absolute inset-x-[14%] top-[10%] bottom-[12%] rounded-t-full border-2" style={{ borderColor: `${gold}aa` }} aria-hidden="true" />
      <div className="absolute inset-x-[17%] top-[13%] bottom-[15%] rounded-t-full border" style={{ borderColor: `${gold}55` }} aria-hidden="true" />
      <div className="absolute inset-0 flex items-center justify-center">
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} />
      </div>
      <span className="absolute bottom-[4%] left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] uppercase" style={{ color: `${textColor}aa`, fontFamily: bodyFont }} aria-hidden="true">❦</span>
    </div>
  )
}

// ———————————————————————————— anim-deco-fan ————————————————————————————
// Art deco: gold fan sunburst, double rules, monogram-style initials.

function DecoFanScene({ image, sceneIndex, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const [navy, gold, bone] = [paletteColors[0] ?? '#14213d', paletteColors[1] ?? '#c8a24c', paletteColors[2] ?? '#eae4d3']
  const textColor = ink ?? (light ? paletteColors[1] : bone)
  const fanOpacity = sceneIndex === 0 ? 0.5 : 0.28
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} zoom="scale-100" playing={playing} />
      <div className="absolute inset-0" style={{ backgroundColor: `${navy}d9` }} aria-hidden="true" />
      {/* deco fan sunburst from top centre */}
      <div
        className="absolute inset-x-0 top-0 h-[46%]"
        style={{
          background: `repeating-conic-gradient(from 180deg at 50% 0%, ${gold}00 0deg 6deg, ${gold}${Math.round(fanOpacity * 255).toString(16).padStart(2, '0')} 6deg 7deg)`,
          maskImage: 'linear-gradient(to bottom, black 30%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      {/* double gold rules */}
      <div className="absolute inset-x-[10%] top-[8%] border-t-2 border-b" style={{ borderColor: gold }} aria-hidden="true" />
      <div className="absolute inset-x-[14%] top-[10.5%] border-t" style={{ borderColor: `${gold}88`, height: 0 }} aria-hidden="true" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        {sceneIndex === 1 && copy.title && (
          <span className="font-serif text-6xl" style={{ fontFamily: headingFont, color: gold }} aria-hidden="true">
            {copy.title.split(/\s+/).map((w) => w.charAt(0)).join('').slice(0, 2)}
          </span>
        )}
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} className="uppercase" />
      </div>
      <div className="absolute inset-x-[10%] bottom-[8%] border-t-2" style={{ borderColor: gold }} aria-hidden="true" />
    </div>
  )
}

// ———————————————————————————— anim-skyward-balloons ————————————————————————————
// Whimsical birthday: pastel balloon blobs, airy upper text block.

function SkywardBalloonsScene({ image, sceneIndex, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const [sky, blush, cream] = [paletteColors[0] ?? '#9cc3d5', paletteColors[1] ?? '#f0c9c2', paletteColors[2] ?? '#fdfbf7']
  const textColor = ink ?? (light ? paletteColors[1] : '#3d4a56')
  const balloons = [
    { left: '12%', top: '18%', size: 34, color: sky, delay: '0s' },
    { left: '78%', top: '14%', size: 26, color: blush, delay: '0.6s' },
    { left: '22%', top: '34%', size: 20, color: cream, delay: '1.1s' },
    { left: '70%', top: '30%', size: 30, color: sky, delay: '0.3s' },
  ]
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} zoom="scale-105" playing={playing} />
      <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-transparent to-white/20" aria-hidden="true" />
      {balloons.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-float"
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size * 1.15,
            backgroundColor: b.color,
            opacity: 0.85,
            animationDelay: b.delay,
            boxShadow: 'inset -3px -4px 0 rgba(0,0,0,0.06)',
          }}
          aria-hidden="true"
        />
      ))}
      <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-10 text-center">
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} />
      </div>
      <span className="absolute bottom-[6%] left-1/2 -translate-x-1/2 rounded-full bg-white/70 px-4 py-1 text-[10px] tracking-[0.3em] uppercase" style={{ color: textColor, fontFamily: bodyFont }} aria-hidden="true">
        Scene {sceneIndex + 1}
      </span>
    </div>
  )
}

// ———————————————————————————— anim-diya-doorway ————————————————————————————
// Housewarming: diya glow vignette, doorway arch, blessing text.

function DiyaDoorwayScene({ image, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const [teal, gold, cream] = [paletteColors[0] ?? '#1f4e4a', paletteColors[1] ?? '#c79a3c', paletteColors[2] ?? '#faf6ee']
  const textColor = ink ?? (light ? paletteColors[1] : cream)
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} zoom="scale-110" playing={playing} />
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 85%, ${gold}33 0%, transparent 55%), linear-gradient(to top, ${teal}cc, transparent 60%)` }} aria-hidden="true" />
      {/* doorway arch */}
      <div className="absolute inset-x-[22%] top-[12%] bottom-[16%] rounded-t-full border-2" style={{ borderColor: `${gold}bb` }} aria-hidden="true" />
      {/* diya glow */}
      <div
        className="absolute bottom-[10%] left-1/2 h-16 w-16 -translate-x-1/2 rounded-full"
        style={{ background: `radial-gradient(circle, ${gold} 0%, ${gold}00 70%)` }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} />
      </div>
      <span className="absolute bottom-[3%] left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] uppercase" style={{ color: `${textColor}aa`, fontFamily: bodyFont }} aria-hidden="true">शुभ विवाह</span>
    </div>
  )
}

// ———————————————————————————— scene-sequence-v1 (generic fallback) ————————————————————————————

function GenericAnimatedScene({ image, copy, light, ink, paletteColors, headingFont, bodyFont, playing }: AnimatedSceneRenderProps) {
  const textColor = ink ?? (light ? paletteColors?.[1] : paletteColors?.[2])
  return (
    <div className="absolute inset-0">
      <SceneArtwork image={image} playing={playing} />
      <div className={cn('absolute inset-0', light ? 'bg-background/10' : 'bg-foreground/20')} aria-hidden="true" />
      <div className="absolute inset-0 flex items-center justify-center">
        <SceneText copy={copy} headingFont={headingFont} bodyFont={bodyFont} color={textColor} />
      </div>
    </div>
  )
}

export const ANIMATED_SCENE_RENDERERS: Record<string, (props: AnimatedSceneRenderProps) => React.JSX.Element> = {
  'anim-marigold-bloom': MarigoldBloomScene,
  'anim-palace-reveal': PalaceRevealScene,
  'anim-deco-fan': DecoFanScene,
  'anim-skyward-balloons': SkywardBalloonsScene,
  'anim-diya-doorway': DiyaDoorwayScene,
  'scene-sequence-v1': GenericAnimatedScene,
}
