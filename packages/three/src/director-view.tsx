'use client';

import { View } from '@react-three/drei';
import { DirectorScene } from './director/director-scene';

/**
 * Full-viewport window into the site's single shared <StageCanvas>, rendered natively
 * through drei's <View.Port /> so it coexists cleanly with every <PlanetView> on the page.
 */
export default function DirectorView({ className }: { className?: string }) {
  return (
    <View
      className={className}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 25 }}
    >
      <DirectorScene />
    </View>
  );
}
