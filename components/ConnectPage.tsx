import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import type { ReactNode } from 'react';
import { CaseShell } from './case-studies/_shared/CaseShell';
import type { Chapter } from './case-studies/_shared/types';

/* ── Connect page ────────────────────────────────────
   Where to find me: Deeb Talks, Instagram and the latest episode,
   on a page of its own with the same floating nav as My Story and
   Podcast. */

const CHAPTERS: Chapter[] = [{ id: 'connect', num: '01', roman: 'I', label: 'Connect', beat: 'Where to find me.' }];
const IMG = '/images/connect';

const Icon = ({ bg, ring, children }: { bg: string; ring?: boolean; children: ReactNode }) => (
  <span
    className="grid place-items-center w-10 h-10 rounded-xl shrink-0"
    style={{ background: bg, boxShadow: ring ? 'inset 0 0 0 1px rgba(255,255,255,.1)' : undefined }}
    aria-hidden
  >
    <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]">
      {children}
    </svg>
  </span>
);

type LinkItem = { label: string; sub: string; href?: string; icon: ReactNode; soon?: boolean };

const LINKS: LinkItem[] = [
  {
    label: 'Instagram',
    sub: 'Weekly product breakdowns',
    href: 'https://www.instagram.com/ahmaddeeb199/',
    icon: (
      <Icon bg="radial-gradient(120% 120% at 20% 110%,#FFD25A 0%,#FF7A2E 28%,#F2246E 55%,#B42BD8 80%,#6A3BF0 100%)">
        <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="12" cy="12" r="3.8" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="16.9" cy="7.2" r="1.15" fill="#fff" />
      </Icon>
    ),
  },
  {
    label: 'YouTube',
    sub: 'Deeb Talks, full episodes',
    href: 'https://www.youtube.com/@Deeb_Talks',
    icon: (
      <Icon bg="#FF0033">
        <rect x="3.5" y="6.5" width="17" height="11" rx="3.2" fill="#fff" />
        <path fill="#FF0033" d="M10.4 9.4v5.2l4.4-2.6z" />
      </Icon>
    ),
  },
  {
    label: 'Spotify',
    sub: 'Listen to Deeb Talks',
    href: 'https://open.spotify.com/show/18ay7pFm3wxrW4QigAbYCb',
    icon: (
      <Icon bg="#1DB954">
        <g fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round">
          <path d="M5.2 9.3c4.4-1.4 9.3-1 13.4 1.1" />
          <path d="M6.2 12.8c3.7-1 7.7-.7 10.9.9" />
          <path d="M7.2 16.1c2.9-.7 5.8-.5 8.3.7" />
        </g>
      </Icon>
    ),
  },
  {
    label: 'YouTube Music',
    sub: 'The podcast feed',
    href: 'https://music.youtube.com/playlist?list=PLBbS8w9V89YU',
    icon: (
      <Icon bg="#1A1A1D" ring>
        <circle cx="12" cy="12" r="8" fill="#FF1E1E" />
        <circle cx="12" cy="12" r="4.8" fill="none" stroke="#fff" strokeWidth="1.4" />
        <path fill="#fff" d="M10.6 9.7v4.6l3.8-2.3z" />
      </Icon>
    ),
  },
  {
    label: 'Apple Podcasts',
    sub: 'On its way',
    soon: true,
    icon: (
      <Icon bg="#8E3FE0">
        <circle cx="12" cy="10" r="2.5" fill="#fff" />
        <path fill="#fff" d="M10.5 13.7h3l-.5 6h-2z" />
        <path fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" d="M8 14.6a5.2 5.2 0 1 1 8 0" />
      </Icon>
    ),
  },
  {
    label: 'Work with me',
    sub: 'DM “audit” for a free review',
    href: 'https://ig.me/m/ahmaddeeb199',
    icon: (
      <Icon bg="#1A1A1D" ring>
        <rect x="4" y="6" width="16" height="12" rx="2.6" fill="none" stroke="#fff" strokeWidth="2" />
        <path fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" d="M4.8 7.2 12 12.6l7.2-5.4" />
      </Icon>
    ),
  },
];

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
      <div className="max-w-[640px] mx-auto px-6 pt-36 md:pt-40 pb-28">
        <section id="connect" className="scroll-mt-24">
          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center mb-10"
          >
            <img
              src={`${IMG}/avatar.webp`}
              alt="Ahmed Eldeeb"
              width={112}
              height={112}
              className="w-28 h-28 rounded-full object-cover mb-6"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,.12)' }}
            />
            <p className="text-white/55 text-sm mb-3">Product designer · Host of Deeb Talks</p>
            <h1 className="text-white text-4xl md:text-5xl font-semibold tracking-[-0.04em] leading-[1.05]">Let’s connect.</h1>
            <p className="text-white/55 text-base md:text-lg leading-relaxed mt-5 max-w-[46ch]">
              I help startups design apps people come back to, I break down real products every week, and on{' '}
              <span className="text-white font-medium">Deeb Talks</span> I sit down with the people who build them for honest
              conversations about design, AI and product.
            </p>
          </motion.header>

          <motion.nav
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            aria-label="Where to find me"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {LINKS.map((l) => {
              const inner = (
                <>
                  {l.icon}
                  <span className="flex flex-col min-w-0 flex-1">
                    <span className="text-white font-semibold text-[15px] leading-tight">{l.label}</span>
                    <span className="text-white/50 text-xs mt-0.5 truncate">{l.sub}</span>
                  </span>
                  {l.soon ? (
                    <span className="text-white/45 text-[11px] border border-white/10 rounded-full px-2 py-0.5 shrink-0">Soon</span>
                  ) : (
                    <ArrowRight className="w-4 h-4 text-white/40 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  )}
                </>
              );
              const cls =
                'group flex items-center gap-3 min-h-[62px] rounded-full pl-2.5 pr-4 py-2.5 border border-white/[0.08] bg-[#0F0F11]';
              return l.soon ? (
                <div key={l.label} aria-disabled className={`${cls} opacity-50`}>
                  {inner}
                </div>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cls} transition-colors hover:border-white/20 hover:bg-[#151518] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50`}
                >
                  {inner}
                </a>
              );
            })}
          </motion.nav>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
            className="mt-12"
          >
            <p className="text-white/45 text-sm font-semibold mb-3 px-1">Latest episode</p>
            <article className="grid sm:grid-cols-[170px_minmax(0,1fr)] gap-4 items-center rounded-[22px] border border-white/[0.08] bg-[#0F0F11] p-3">
              <img
                src={`${IMG}/ep01.webp`}
                alt="EP.01 cover: Mohamed Atwa and Ahmed Eldeeb"
                loading="lazy"
                className="w-full aspect-video object-cover rounded-xl"
              />
              <div className="min-w-0 pr-2">
                <p className="text-[#FF8A00] text-xs font-semibold">EP.01 with Mohamed Atwa</p>
                <p className="text-white font-semibold leading-snug mt-1">After the AI Hype: Are We Really Better?</p>
                <p className="text-white/45 text-xs mt-1">43 min · Egyptian Arabic, English subtitles</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <a
                    href="https://youtu.be/uJHBdg5M9A0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white text-black text-sm font-semibold"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Watch
                  </a>
                  <a
                    href="https://open.spotify.com/episode/1LB1tUrDQ1PJ8sKd5vy3gI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center h-9 px-4 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/5"
                  >
                    Listen on Spotify
                  </a>
                </div>
              </div>
            </article>
          </motion.div>
        </section>
      </div>
    </CaseShell>
  );
}
