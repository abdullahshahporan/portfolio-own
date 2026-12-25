import { Component, Suspense, useEffect, useRef, useState } from 'react';
import useDeviceTier from '../../hooks/useDeviceTier';

/**
 * SceneErrorBoundary catches any WebGL context or shader errors
 * and gracefully falls back.
 */
class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(error) {
    if (typeof window !== 'undefined') {
      window.__lastHeroError = {
        message: error?.message,
        stack: error?.stack,
        toString: String(error),
      };
    }
    return { failed: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof window !== 'undefined') {
      window.__lastHeroErrorInfo = errorInfo;
    }
    console.error('SceneErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.failed) {
      console.error('SceneErrorBoundary rendering fallback due to error:', this.state.error);
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function SceneMount({
  scene: Scene,
  fallback = null,
  className = '',
  rootMargin = '150px 0px',
  allowReducedMotion = true,
  initialActive = false,
  ...sceneProps
}) {
  const ref = useRef(null);
  const tier = useDeviceTier();
  // Only Hero (initialActive) mounts on first render. Offscreen scenes wait until visible to avoid WebGL context exhaustion.
  const [mounted, setMounted] = useState(() => Boolean(initialActive));
  const [active, setActive] = useState(() => Boolean(initialActive));

  const enabled = Boolean(tier.webgl);

  useEffect(() => {
    if (!enabled || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
        if (entry.isIntersecting) {
          setMounted(true);
        } else if (!initialActive) {
          // Unmount offscreen canvases to release WebGL context and avoid browser context limits
          setMounted(false);
        }
      },
      { rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enabled, initialActive, rootMargin]);

  return (
    <div ref={ref} className={`scene-mount ${className}`} aria-hidden="true">
      {enabled && mounted ? (
        <SceneErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <Scene active={active} tier={tier} {...sceneProps} />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
