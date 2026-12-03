const HERO_VIDEO_URL =
  'https://designerstephen.github.io/public-assets/videos/serene-art-hero.mp4';

/** Full-bleed background video with deep ocean fallback and editorial legibility scrim. */
export function HeroVideoBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 h-full w-full overflow-hidden bg-[hsl(201,100%,13%)]"
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      >
        <source src={HERO_VIDEO_URL} type="video/mp4" />
      </video>
      <div className="scrim-overlay absolute inset-0" />
    </div>
  );
}
