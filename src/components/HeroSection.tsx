'use client';

import GatewaySequence from './hero/GatewaySequence';

interface HeroSectionProps {
  isReady?: boolean;
}

export default function HeroSection({
  isReady = true,
}: HeroSectionProps) {
  if (!isReady) return null;

  return (
    <section id="home">
      <GatewaySequence />
    </section>
  );
}