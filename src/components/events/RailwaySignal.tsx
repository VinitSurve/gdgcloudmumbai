interface RailwaySignalProps {
  status: 'red' | 'green';
}

export default function RailwaySignal({ status }: RailwaySignalProps) {
  const isGreen = status === 'green';

  return (
    <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white/80 px-4 py-2 shadow-sm">
      <span
        className="h-3 w-3 rounded-full"
        style={{ backgroundColor: isGreen ? '#22c55e' : '#dc2626' }}
      />
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-black/70">
        Signal {isGreen ? 'Green' : 'Red'}
      </span>
    </div>
  );
}
