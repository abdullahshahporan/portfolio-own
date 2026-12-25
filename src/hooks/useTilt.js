import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

const spring = { stiffness: 220, damping: 22, mass: 0.6 };

// Pointer-driven 3D tilt. Mouse only: touch and reduced-motion users get a still card.
export default function useTilt(max = 8) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), spring);

  const onPointerMove = (event) => {
    if (reduce || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    px.set(x - 0.5);
    py.set(y - 0.5);
    event.currentTarget.style.setProperty('--mx', `${x * 100}%`);
    event.currentTarget.style.setProperty('--my', `${y * 100}%`);
  };

  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  return { rotateX, rotateY, handlers: { onPointerMove, onPointerLeave } };
}
