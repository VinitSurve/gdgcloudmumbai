import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { motion, useMotionValue, useMotionValueEvent } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import type { RouteId } from '@/types/route';

interface TrainProps {
  pathRefs: MutableRefObject<Record<RouteId, SVGPathElement | null>>;
  routeId: RouteId;
  progress: MotionValue<number>;
}

export default function Train({ pathRefs, routeId, progress }: TrainProps) {
  const trainX = useMotionValue(0);
  const trainY = useMotionValue(0);
  const trainRotate = useMotionValue(0);
  const lengthRef = useRef(0);
  const routeRef = useRef<RouteId>(routeId);

  useEffect(() => {
    routeRef.current = routeId;
    const pathEl = pathRefs.current[routeId];
    lengthRef.current = pathEl?.getTotalLength() ?? 0;
    if (pathEl && lengthRef.current > 0) {
      const value = progress.get();
      const clamped = Math.min(Math.max(value, 0), 1);
      const point = pathEl.getPointAtLength(lengthRef.current * clamped);
      trainX.set(point.x);
      trainY.set(point.y);
    }
  }, [routeId, pathRefs]);

  useMotionValueEvent(progress, 'change', (value) => {
    const pathEl = pathRefs.current[routeRef.current];
    if (!pathEl) return;

    if (lengthRef.current === 0) {
      lengthRef.current = pathEl.getTotalLength();
    }

    const clamped = Math.min(Math.max(value, 0), 1);
    const length = lengthRef.current;
    const point = pathEl.getPointAtLength(length * clamped);
    const next = pathEl.getPointAtLength(length * Math.min(1, clamped + 0.002));

    trainX.set(point.x);
    trainY.set(point.y);
    trainRotate.set((Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI);
  });

  return (
    <motion.g style={{ x: trainX, y: trainY, rotate: trainRotate }} transformOrigin="center">
      <image href="/train1.webp" width={44} height={44} x={-22} y={-22} />
    </motion.g>
  );
}
