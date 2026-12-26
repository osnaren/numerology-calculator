import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';

/** Lets people install Naazhi on their phone; daily tools will build on this. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Naazhi · நாழி',
    short_name: 'Naazhi',
    description: 'Tamil astrology, beautifully explained. தமிழ் ஜோதிடம், அழகாக விளக்கப்பட்டது.',
    start_url: '/',
    display: 'standalone',
    background_color: SITE.themeColor,
    theme_color: SITE.themeColor,
    lang: 'ta-IN',
    categories: ['education', 'lifestyle'],
    icons: [
      { src: '/icons/192', sizes: '192x192', type: 'image/png' },
      { src: '/icons/512', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
