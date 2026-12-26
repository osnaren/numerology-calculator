'use client';

import { supportsWebGL } from '@naazhi/three';
import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore } from 'react';

const StageCanvas = dynamic(() => import('@naazhi/three/canvas'), { ssr: false });
const noopSubscribe = () => () => {};

/**
 * Mounts the site's single WebGL canvas once the page is idle. Planets on the page draw into
 * it through <Planet>; without WebGL they keep showing their still portraits.
 */
export function StageHost() {
  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!webgl) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 150));
    const id = ric(() => setReady(true), { timeout: 1200 });
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [webgl]);

  if (!webgl || !ready) return null;
  // Above page content (views only draw inside their own boxes, which never hold text) and
  // below the header and overlays, so a planet inside a solid card still shows.
  return <StageCanvas className="z-30" />;
}
