import type { PackageDefinition } from './model'

export const packageSeed: PackageDefinition[] = [
  {
    id: 'package-digital-card-diy',
    version: 1,
    name: 'Digital card · DIY',
    serviceLevel: 'diy',
    includedFeatureIds: [],
  },
  {
    id: 'package-animated-diy',
    version: 1,
    name: 'Animated invitation · DIY',
    serviceLevel: 'diy',
    includedFeatureIds: [],
  },
  {
    id: 'package-website-diy',
    version: 1,
    name: 'Invitation website · DIY',
    serviceLevel: 'diy',
    includedFeatureIds: [],
  },
]

export const packageIdByProduct = {
  'digital-card': 'package-digital-card-diy',
  animated: 'package-animated-diy',
  website: 'package-website-diy',
} as const
