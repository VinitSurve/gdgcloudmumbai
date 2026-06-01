import type { StationType } from '@/types/route';

interface StationProps {
  x: number;
  y: number;
  name: string;
  type: StationType;
  isActive: boolean;
  color: string;
}

export default function Station({ x, y, name, type, isActive, color }: StationProps) {
  const radius = type === 'major' ? 8 : 6;
  const glowRadius = radius + 6;

  return (
    <g>
      {isActive && (
        <circle cx={x} cy={y} r={glowRadius} fill={color} opacity={0.18} />
      )}
      <circle
        cx={x}
        cy={y}
        r={radius}
        fill={isActive ? color : '#111111'}
        stroke={isActive ? color : '#c5c5c5'}
        strokeWidth={2}
      />
      <text
        x={x}
        y={y - 14}
        textAnchor="middle"
        fill={isActive ? '#111111' : '#666666'}
        fontSize={11}
        fontWeight={isActive ? 600 : 500}
        letterSpacing="0.08em"
      >
        {name.toUpperCase()}
      </text>
    </g>
  );
}
