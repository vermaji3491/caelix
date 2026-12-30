'use client'

import type { TemplateDefinition } from '@/lib/templates/model'
import { previewLocaleName, previewLocales } from '@/lib/invitations/preview'
import { cn } from '@/lib/utils'

const controlClass = 'h-9 rounded-full border bg-card px-3 text-sm focus:border-primary focus:outline-none'

export function PreviewControls({
  template,
  paletteId,
  fontPairId,
  locale,
  onPaletteChange,
  onFontPairChange,
  onLocaleChange,
}: {
  template: TemplateDefinition
  paletteId: string
  fontPairId: string
  locale: string
  onPaletteChange: (paletteId: string) => void
  onFontPairChange: (fontPairId: string) => void
  onLocaleChange: (locale: string) => void
}) {
  const locales = previewLocales(template)
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border bg-card/80 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2" role="group" aria-label="Preview palette">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Palette</span>
        {template.theme.palettes.map((palette) => (
          <button
            key={palette.id}
            type="button"
            aria-pressed={paletteId === palette.id}
            aria-label={`Use ${palette.name} palette`}
            title={palette.name}
            onClick={() => onPaletteChange(palette.id)}
            className={cn('flex size-8 items-center justify-center rounded-full ring-1 ring-border', paletteId === palette.id && 'ring-2 ring-primary')}
          >
            <span className="flex -space-x-1">
              {palette.colors.slice(0, 3).map((color, index) => (
                <span key={`${color}-${index}`} className="size-4 rounded-full ring-1 ring-background" style={{ backgroundColor: color }} />
              ))}
            </span>
          </button>
        ))}
      </div>

      <label className="flex min-w-0 max-w-full items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Type
        <select value={fontPairId} onChange={(event) => onFontPairChange(event.target.value)} className={cn(controlClass, 'min-w-0 max-w-full flex-1 sm:max-w-none sm:flex-none')}>
          {template.theme.fontPairs.map((pair) => (
            <option key={pair.id} value={pair.id}>{pair.headingFont} + {pair.bodyFont}</option>
          ))}
        </select>
      </label>

      {locales.length > 1 && (
        <label className="flex min-w-0 max-w-full items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Language
          <select value={locale} onChange={(event) => onLocaleChange(event.target.value)} className={cn(controlClass, 'min-w-0 max-w-full flex-1 sm:max-w-none sm:flex-none')}>
            {locales.map((code) => (
              <option key={code} value={code}>{previewLocaleName(code)}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}
