import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import type { ReactNode } from 'react';
import { CaseShell } from './case-studies/_shared/CaseShell';
import type { Chapter } from './case-studies/_shared/types';

/* ── Connect page ────────────────────────────────────
   Where to find me, on a page of its own with the same floating nav
   as My Story and Podcast: a short intro, the newest Deeb Talks
   episode as the hero, every channel as a card with its round app
   icon, and one clear way to work together.

   Channels without a link yet (X, SoundCloud, Apple Music) stay out
   until their URL is filled in below. */

const CHAPTERS: Chapter[] = [{ id: 'connect', num: '01', roman: 'I', label: 'Connect', beat: 'Where to find me.' }];
const IMG = '/images/connect';
const ICON = `${IMG}/icons`;
const ease = [0.22, 1, 0.36, 1] as const;

/* round app icons: the supplied artwork, plus drawn ones in the same style */
const Round = ({ src, children, size = 44 }: { src?: string; children?: ReactNode; size?: number }) =>
  src ? (
    <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full" style={{ width: size, height: size }} />
  ) : (
    <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0" aria-hidden>
      {children}
    </svg>
  );

const YouTubeIcon = () => (
  <Round>
    <defs>
      <linearGradient id="cn-yt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FF3B4E" />
        <stop offset="1" stopColor="#E00020" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill="url(#cn-yt)" />
    <rect x="12" y="15" width="24" height="18" rx="5.5" fill="#fff" />
    <path d="M21.5 19.6v8.8l7.2-4.4z" fill="#E00020" />
  </Round>
);
const YouTubeMusicIcon = () => (
  <Round>
    <circle cx="24" cy="24" r="24" fill="#FF0033" />
    <circle cx="24" cy="24" r="11" fill="none" stroke="#fff" strokeWidth="2.4" />
    <path d="M21 19.2v9.6l8-4.8z" fill="#fff" />
  </Round>
);
const SpotifyIcon = () => (
  <Round>
    <defs>
      <linearGradient id="cn-sp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2BE06A" />
        <stop offset="1" stopColor="#0FB04C" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill="url(#cn-sp)" />
    <circle cx="24" cy="24" r="13.5" fill="#000" />
    <g fill="none" stroke="#22D660" strokeWidth="2.6" strokeLinecap="round">
      <path d="M16 20.4c5.3-1.8 11-1.3 15.6 1.4" />
      <path d="M17 24.6c4.3-1.3 8.9-.9 12.5 1.1" />
      <path d="M18 28.6c3.3-.9 6.6-.6 9.2.8" />
    </g>
  </Round>
);

const FacebookIcon = () => (
  <Round>
    <defs>
      <linearGradient id="cn-fb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2D8CFF" />
        <stop offset="1" stopColor="#0866FF" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill="url(#cn-fb)" />
    <path
      fill="#fff"
      d="M26.6 48V31.4h5.2l.8-6.1h-6v-3.9c0-1.8.5-3 3-3h3.2v-5.4c-.6-.1-2.5-.2-4.6-.2-4.6 0-7.7 2.8-7.7 7.9v4.6h-5.2v6.1h5.2V48z"
    />
  </Round>
);

type Channel = { label: string; sub: string; href: string; icon: ReactNode };

const CHANNELS: Channel[] = [
  {
    label: 'Instagram',
    sub: 'Weekly product breakdowns',
    href: 'https://www.instagram.com/ahmaddeeb199/',
    icon: <Round src={`${ICON}/instagram.webp`} />,
  },
  { label: 'YouTube', sub: 'Deeb Talks, full episodes', href: 'https://www.youtube.com/@Deeb_Talks', icon: <YouTubeIcon /> },
  { label: 'Spotify', sub: 'Listen to Deeb Talks', href: 'https://open.spotify.com/show/18ay7pFm3wxrW4QigAbYCb', icon: <SpotifyIcon /> },
  {
    label: 'YouTube Music',
    sub: 'The podcast feed',
    href: 'https://music.youtube.com/playlist?list=PLBbS8w9V89YU',
    icon: <YouTubeMusicIcon />,
  },
  // add the URL to show each of these
  { label: 'Apple Music', sub: 'Deeb Talks on Apple', href: '', icon: <Round src={`${ICON}/apple-music.webp`} /> },
  { label: 'SoundCloud', sub: 'Audio episodes', href: '', icon: <Round src={`${ICON}/soundcloud.webp`} /> },
  { label: 'X', sub: 'Short notes on design', href: 'https://x.com/eldeeb422', icon: <Round src={`${ICON}/x.webp`} /> },
  { label: 'Facebook', sub: 'Updates and new episodes', href: 'https://www.facebook.com/ahmed.eldeeb.7587/', icon: <FacebookIcon /> },
].filter((c) => c.href);

export function ConnectPage({
  onBack,
  onNavigate,
  onPage,
}: {
  onBack: () => void;
  onNavigate?: (sectionId: string | null) => void;
  onPage?: (page: 'about' | 'podcast' | 'connect') => void;
}) {
  return (
    <CaseShell
      chapters={CHAPTERS}
      metaLine="Connect"
      onBack={onBack}
      pillId="connect-tab-pill"
      hideTabs
      siteNav={onNavigate ? { onNavigate, current: 'Connect', onPage } : undefined}
    >
      <div className="max-w-[720px] mx-auto px-6 pt-36 md:pt-40 pb-28">
        <section id="connect" className="scroll-mt-24">
          {/* intro */}
          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="flex flex-col items-center text-center"
          >
            <div className="relative mb-7">
              <img
                src={`${IMG}/portrait.webp`}
                alt="Ahmed Eldeeb"
                width={224}
                height={280}
                className="w-[200px] md:w-[224px] aspect-[4/5] rounded-[28px] object-cover"
                style={{ boxShadow: '0 0 0 1px rgba(255,255,255,.12)' }}
              />
              {/* the show, worn like a badge */}
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white text-black text-xs font-semibold px-3 py-1.5 shadow-[0_0_0_4px_#000]">
                Host of Deeb Talks
              </span>
            </div>
            <p className="text-white/50 text-sm mb-3">Ahmed Eldeeb · Product designer</p>
            <h1 className="text-white text-[44px] md:text-6xl font-semibold tracking-[-0.045em] leading-[1.02]">
              Let’s <span className="text-white/40">connect.</span>
            </h1>
            <p className="text-white/60 text-base md:text-lg leading-relaxed mt-5 max-w-[48ch]">
              I help startups design apps people come back to, I break down real products every week, and on Deeb Talks I sit down
              with the people who build them for honest conversations about design, AI and product.
            </p>
            {/* the channels at a glance */}
            <div className="flex items-center gap-3 mt-7" aria-hidden>
              {CHANNELS.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  className="transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="scale-90">{c.icon}</div>
                </a>
              ))}
            </div>
          </motion.header>

          {/* the newest episode, as the hero */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.08 }}
            className="mt-14 rounded-[28px] border border-white/[0.08] bg-[#0C0C0E] overflow-hidden"
          >
            <a
              href="https://youtu.be/uJHBdg5M9A0"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-video overflow-hidden"
              aria-label="Watch EP.01 on YouTube"
            >
              <img
                src={`${IMG}/ep01.webp`}
                alt="EP.01 cover: Mohamed Atwa and Ahmed Eldeeb"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <span className="absolute left-5 bottom-5 flex items-center gap-2 rounded-full bg-white text-black text-sm font-semibold pl-2 pr-4 py-2">
                <span className="grid place-items-center w-7 h-7 rounded-full bg-black text-white">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                Watch · 43 min
              </span>
            </a>
            <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-end gap-4 md:gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-[#FF8A00] text-xs font-semibold">Latest episode · EP.01 with Mohamed Atwa</p>
                <p className="text-white text-xl md:text-2xl font-semibold tracking-[-0.02em] leading-snug mt-1.5">
                  After the AI Hype: Are We Really Better?
                </p>
                <p className="text-white/45 text-sm mt-1.5">Egyptian Arabic, English subtitles</p>
              </div>
              <a
                href="https://open.spotify.com/episode/1LB1tUrDQ1PJ8sKd5vy3gI"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 pl-1.5 pr-4 rounded-full border border-white/15 text-white text-sm font-semibold hover:bg-white/5 shrink-0 self-start md:self-auto"
              >
                <span className="scale-[0.7] -m-1.5">
                  <SpotifyIcon />
                </span>
                Listen on Spotify
              </a>
            </div>
          </motion.article>

          {/* every channel */}
          <motion.nav
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.16 }}
            aria-label="Where to find me"
            className="mt-10"
          >
            <p className="text-white/45 text-sm font-semibold mb-3 px-1">Follow along</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHANNELS.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-[22px] p-3 pr-4 border border-white/[0.08] bg-[#0C0C0E] transition-colors hover:border-white/20 hover:bg-[#121215] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  {c.icon}
                  <span className="flex flex-col min-w-0 flex-1">
                    <span className="text-white font-semibold leading-tight">{c.label}</span>
                    <span className="text-white/45 text-[13px] mt-0.5 truncate">{c.sub}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white/35 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white/70" />
                </a>
              ))}
            </div>
          </motion.nav>

          {/* one clear way to work together */}
          <motion.a
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.24 }}
            href="https://ig.me/m/ahmaddeeb199"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-10 flex items-center gap-4 rounded-[28px] bg-white text-black p-5 md:p-6"
          >
            <Round src={`${ICON}/mail.webp`} size={52} />
            <span className="flex-1 min-w-0">
              <span className="block text-lg md:text-xl font-semibold tracking-[-0.02em] leading-tight">Work with me</span>
              <span className="block text-black/55 text-sm md:text-[15px] mt-1">
                DM “audit” on Instagram for a free review of your app.
              </span>
            </span>
            <span className="grid place-items-center w-10 h-10 rounded-full bg-black text-white shrink-0 transition-transform group-hover:translate-x-1">
              <ArrowRight className="w-4 h-4" />
            </span>
          </motion.a>
        </section>
      </div>
    </CaseShell>
  );
}
