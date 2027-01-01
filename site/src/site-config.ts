import type { SiteConfig } from '@mcptoolshop/site-theme'

export const config: SiteConfig = {
  title: 'Scene Supply',
  description: 'Build modular Godot rooms with 24 models, 30 assemblies and a searchable offline catalog.',
  logoBadge: 'SS',
  brandName: 'Charter Worlds',
  repoUrl: 'https://github.com/charter-worlds/scene-supply',
  handbookUrl: 'handbook/',
  footerText: 'Charter Worlds · MIT code · CC BY 4.0 art',
  hero: {
    badge: 'Godot 4.7',
    headline: 'Scene Supply',
    headlineAccent: 'River Ward',
    description: 'Build modular Godot rooms with 24 models, 30 assemblies and a searchable offline catalog.',
    primaryCta: { href: '#examples', label: 'See examples' },
    secondaryCta: { href: 'handbook/', label: 'Read the Handbook' },
    previews: [
      { label: 'Godot', code: 'godot --path .' }
    ],
  },
  sections: [],
}
