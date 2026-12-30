/* A very fine film grain. It gives the glows a surface and keeps their long,
   dark gradients from showing bands. One small tile, repeated. */
const TILE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.1 -.35"/></filter><rect width="180" height="180" filter="url(#n)"/></svg>',
)}")`;

export function Grain({ opacity = 0.09 }: { opacity?: number }) {
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: TILE, opacity }} />;
}
