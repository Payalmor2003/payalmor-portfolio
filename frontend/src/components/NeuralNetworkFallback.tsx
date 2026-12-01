/**
 * Lightweight CSS-only neural-network visual used when the user prefers
 * reduced motion, or as an instant-paint placeholder while the 3D canvas
 * lazy-loads.
 */
export function NeuralNetworkFallback() {
  const nodes = Array.from({ length: 14 });

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-md"
      role="img"
      aria-label="Stylized neural network visualization"
    >
      <div className="absolute inset-0 rounded-full bg-glow-radial blur-2xl" />
      <div className="absolute inset-10 rounded-full border border-accent-blue/20" />
      <div className="absolute inset-20 rounded-full border border-accent-violet/20" />
      <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-accent-blue via-accent-cyan to-accent-purple shadow-glow" />
      {nodes.map((_, index) => {
        const angle = (index / nodes.length) * Math.PI * 2;
        const radius = 42 + (index % 3) * 6;
        const x = 50 + radius * Math.cos(angle) * 0.9;
        const y = 50 + radius * Math.sin(angle) * 0.9;
        return (
          <span
            key={index}
            className="absolute h-2 w-2 rounded-full bg-accent-cyan shadow-glow-cyan"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        );
      })}
    </div>
  );
}

export default NeuralNetworkFallback;
