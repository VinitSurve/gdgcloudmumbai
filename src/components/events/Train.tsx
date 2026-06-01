'use client';

import { useMemo } from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';
import type { RefObject } from 'react';
import type { RouteId } from '@/types/route';

interface TrainProps {
  pathRefs: RefObject<Record<RouteId, SVGPathElement | null>>;
  routeId: RouteId;
  progress: MotionValue<number>;
}

export default function Train({
  pathRefs,
  routeId,
  progress,
}: TrainProps) {
  const trainX = useTransform(progress, (value) => {
    const path = pathRefs.current?.[routeId];

    if (!path) return 400;

    const length = path.getTotalLength();
    const point = path.getPointAtLength(length * value);

    return point.x;
  });

  const trainY = useTransform(progress, (value) => {
    const path = pathRefs.current?.[routeId];

    if (!path) return 90;

    const length = path.getTotalLength();
    const point = path.getPointAtLength(length * value);

    return point.y;
  });

  const trainRotate = useTransform(progress, (value) => {
    const path = pathRefs.current?.[routeId];

    if (!path) return 0;

    const length = path.getTotalLength();

    const current = path.getPointAtLength(length * value);

    const next = path.getPointAtLength(
      Math.min(length, length * value + 2)
    );

    return (
      (Math.atan2(next.y - current.y, next.x - current.x) * 180) /
      Math.PI
    );
  });

  return (
    <motion.g
      style={{
        x: trainX,
        y: trainY,
        rotate: trainRotate,
      }}
    >
      <image
        href="/train1.webp"
        width={44}
        height={44}
        x={-22}
        y={-22}
      />
    </motion.g>
  );
}