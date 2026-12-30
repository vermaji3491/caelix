'use client'

import { useState } from 'react'
import { AnimatedPreview } from '@/components/product/animated-preview'
import { CardViewer } from '@/components/product/card-viewer'
import { WebsitePreview } from '@/components/product/website-preview'
import type { InvitationContent } from '@/lib/invitations/model'
import { heroPreviewAsset, isLightArtwork, previewLocales } from '@/lib/invitations/preview'
import { sampleInvitationContent } from '@/lib/invitations/sample'
import type { TemplateDefinition } from '@/lib/templates/model'
import { PreviewControls } from './preview-controls'

export function TemplatePreview({
  definition,
  content = sampleInvitationContent,
}: {
  definition: TemplateDefinition
  content?: InvitationContent
}) {
  const [paletteId, setPaletteId] = useState(definition.theme.defaultPaletteId)
  const [fontPairId, setFontPairId] = useState(definition.theme.defaultFontPairId)
  const [locale, setLocale] = useState(() => previewLocales(definition)[0] ?? 'en')

  const palette = definition.theme.palettes.find((item) => item.id === paletteId) ?? definition.theme.palettes.find((item) => item.id === definition.theme.defaultPaletteId)
  const fontPair = definition.theme.fontPairs.find((item) => item.id === fontPairId) ?? definition.theme.fontPairs.find((item) => item.id === definition.theme.defaultFontPairId)
  if (!palette || !fontPair) {
    throw new Error(`Template "${definition.id}" has an invalid default theme selection.`)
  }

  const image = heroPreviewAsset(definition)?.src ?? '/images/hero.webp'
  const locales = previewLocales(definition)
  const activeLocale = locales.includes(locale) ? locale : locales[0] ?? 'en'
  const light = isLightArtwork(definition)

  return (
    <div className="flex w-full flex-col gap-4">
      <PreviewControls
        template={definition}
        paletteId={palette.id}
        fontPairId={fontPair.id}
        locale={activeLocale}
        onPaletteChange={setPaletteId}
        onFontPairChange={setFontPairId}
        onLocaleChange={setLocale}
      />

      {definition.product === 'digital-card' && (
        <CardViewer
          image={image}
          layoutKey={definition.spec.layoutKey}
          pages={definition.spec.pages}
          aspectRatio={definition.spec.aspectRatio}
          locales={locales}
          content={content}
          locale={activeLocale}
          onLocaleChange={setLocale}
          light={light}
          paletteColors={palette.colors}
          headingFont={fontPair.headingFont}
          bodyFont={fontPair.bodyFont}
        />
      )}

      {definition.product === 'animated' && (
        <div className="rounded-3xl bg-foreground p-4 text-background md:p-6">
          <AnimatedPreview
            image={image}
            layoutKey={definition.spec.layoutKey}
            scenes={definition.spec.scenes}
            duration={definition.spec.durationSeconds}
            content={content}
            locale={activeLocale}
            light={light}
            paletteColors={palette.colors}
            headingFont={fontPair.headingFont}
            bodyFont={fontPair.bodyFont}
            hasMusic={definition.spec.hasMusic}
          />
        </div>
      )}

      {definition.product === 'website' && (
        <WebsitePreview
          image={image}
          layoutKey={definition.spec.layoutKey}
          sections={definition.spec.sections}
          templateName={definition.name}
          slug={definition.slug}
          content={content}
          locale={activeLocale}
          sampleContent
          rsvp={definition.spec.rsvp}
          paletteColors={palette.colors}
          light={light}
          headingFont={fontPair.headingFont}
          bodyFont={fontPair.bodyFont}
        />
      )}
    </div>
  )
}
