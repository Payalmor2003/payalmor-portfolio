import { lazy, Suspense } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { NeuralNetworkFallback } from './NeuralNetworkFallback';

const NeuralNetworkCanvas = lazy(() =>
  import('./NeuralNetworkCanvas').then((module) => ({ default: module.NeuralNetworkCanvas }))
);

/**
 * Hero visual: renders the interactive React Three Fiber neural network,
 * lazy-loaded behind Suspense, with a CSS fallback for reduced-motion
 * preferences or while the 3D bundle is still loading.
 */
export function HeroVisual() {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return <NeuralNetworkFallback />;
  }

  return (
    <div className="relative aspect-square w-full max-w-md mx-auto">
      <Suspense fallback={<NeuralNetworkFallback />}>
        <NeuralNetworkCanvas />
      </Suspense>
    </div>
  );
}

export default HeroVisual;
