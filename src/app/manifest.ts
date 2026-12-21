import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bijuka — Verified Farmer Advisory Copilot',
    short_name: 'Bijuka',
    description:
      'Verified, multilingual voice-first farmer advisory and scheme-access copilot (PM-KISAN, PMFBY, KCC, weather & Case Packet escalation).',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6f8f4',
    theme_color: '#166534',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
