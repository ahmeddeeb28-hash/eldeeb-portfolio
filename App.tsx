import { Navigation } from './components/Navigation';
import { PremiumHero } from './components/PremiumHero';
import { Projects } from './components/Projects';
import { LeadershipStrategy } from './components/LeadershipStrategy';
import { BrandsStats } from './components/BrandsStats';
import { Testimonials } from './components/Testimonials';
import { ProofOfPresence } from './components/ProofOfPresence';
import { Articles } from './components/Articles';
import { Footer } from './components/Footer';
import { CASE_STUDY_REGISTRY, HIDDEN_PROJECTS } from './components/case-studies/registry';
import { AnimatePresence } from 'motion/react';
import { HeroMessages } from './components/home/HeroMessages';
import { StackLayer } from './components/home/Stack';
import { canSlide, changePage, whenLoaded } from './components/home/pageTransition';
import { startHomeScroll } from './lib/homeScroll';
import { Fragment, useRef, useState, useEffect, lazy, Suspense } from 'react';
import { scrollToSection, scrollToTop } from './lib/scrollToSection';
import { track, trackPage } from './lib/analytics';
import { applyMeta } from './lib/seo';
import { ConsentBanner } from './components/ConsentBanner';

/* The About page is the heaviest view on the site and only opens
   on demand, so it ships as its own chunk. */
const loadPage = {
  about: () => import('./components/AboutPage'),
  podcast: () => import('./components/PodcastPage'),
  connect: () => import('./components/ConnectPage'),
};
const AboutPage = lazy(() => loadPage.about().then((m) => ({ default: m.AboutPage })));
const PodcastPage = lazy(() => loadPage.podcast().then((m) => ({ default: m.PodcastPage })));
const ConnectPage = lazy(() => loadPage.connect().then((m) => ({ default: m.ConnectPage })));

/* ── Routing ──────────────────────────────────────────
   The overlays used to be pure state, and every pushState call
   omitted its third argument, so the address bar never moved.
   Copying the URL from an open case study handed someone the
   home page. Each view now owns a real path:

     /                      home
     /about                 the Director's Cut
     /podcast               the podcast player and every episode
     /connect               where to find me (/links lands here too)
     /work/<case-study-id>  a single case study

   vercel.json already rewrites every path to index.html, so
   these survive a cold load, a refresh, and a shared link. */
type Route =
  | { view: 'home' }
  | { view: 'about' }
  | { view: 'podcast' }
  | { view: 'connect' }
  | { view: 'case'; id: string };

function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/about') return { view: 'about' };
  if (path === '/podcast') return { view: 'podcast' };
  if (path === '/connect' || path === '/links') return { view: 'connect' };
  const match = path.match(/^\/work\/([A-Za-z0-9._-]+)$/);
  /* An unknown slug resolves to home rather than rendering an
     empty overlay; the mount effect then corrects the URL. */
  if (match && CASE_STUDY_REGISTRY[match[1]]) return { view: 'case', id: match[1] };
  return { view: 'home' };
}

function routeToPath(route: Route): string {
  if (route.view === 'about') return '/about';
  if (route.view === 'podcast') return '/podcast';
  if (route.view === 'connect') return '/connect';
  if (route.view === 'case') return `/work/${route.id}`;
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));
  const containerRef = useRef<HTMLDivElement>(null);
  /* Counts only the entries this app pushed, so closing an overlay
     can tell whether going back stays inside the site. Someone who
     opened a shared /work/... link in a fresh tab has nothing to go
     back to, and history.back() would send them off-site. */
  const pushedEntries = useRef(0);

  const activeProjectId = route.view === 'case' ? route.id : null;
  const aboutPageOpen = route.view === 'about';
  const podcastPageOpen = route.view === 'podcast';
  const connectPageOpen = route.view === 'connect';
  const overlayOpen = Boolean(activeProjectId) || aboutPageOpen || podcastPageOpen || connectPageOpen;


  /* Normalise the address bar once on load, so a trailing slash or
     an unknown slug cannot leave the URL describing a page that is
     not on screen. */
  useEffect(() => {
    const canonical = routeToPath(route);
    if (window.location.pathname !== canonical) {
      window.history.replaceState({ view: route.view }, '', canonical);
    }
  }, []);

  /* Per route: the title and share tags, then one GA4 page view (the
     first one included). Vercel Analytics follows pushState on its own. */
  useEffect(() => {
    // the tab title and share tags follow the route; the page view uses them
    applyMeta(routeToPath(route));
    trackPage(routeToPath(route), document.title);
  }, [route.view, activeProjectId]);

  /* Browser and hardware back/forward now derive the view from the
     URL instead of blindly closing whatever is open, so forward
     works as well as back. */
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      pushedEntries.current = Math.max(0, pushedEntries.current - 1);
      const next = parseRoute(window.location.pathname);
      // a swipe back already moved the page, so don't move it twice
      if (e.hasUAVisualTransition) setRoute(next);
      else changePage(next.view === 'home' ? 'back' : 'forward', () => setRoute(next));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  /* The home page eases its scrolling only while it is the view on
     screen; case studies and pages run their own (see CaseShell). */
  useEffect(() => (overlayOpen ? undefined : startHomeScroll()), [overlayOpen]);

  /* a second click while a page is still loading must not open it twice */
  const opening = useRef(false);
  const navigate = async (next: Route) => {
    if (opening.current) return;
    opening.current = true;
    await whenLoaded(next.view === 'case' ? CASE_STUDY_REGISTRY[next.id].preload() : next.view === 'home' ? undefined : loadPage[next.view]());
    opening.current = false;
    changePage('forward', () => {
      window.history.pushState({ view: next.view }, '', routeToPath(next));
      pushedEntries.current += 1;
      setRoute(next);
    });
  };

  const goHome = () => {
    if (pushedEntries.current > 0) {
      window.history.back();
      return;
    }
    changePage('back', () => {
      window.history.replaceState({ view: 'home' }, '', '/');
      setRoute({ view: 'home' });
    });
  };

  const openProject = (id: string) => {
    track('case_study_open', { id, from: 'card' });
    navigate({ view: 'case', id });
  };
  const closeProject = goHome;
  const openAboutPage = () => {
    track('about_open');
    navigate({ view: 'about' });
  };
  const closeAboutPage = goHome;
  const openPodcastPage = () => {
    track('podcast_open');
    navigate({ view: 'podcast' });
  };
  /* from one page's floating nav straight to the other page */
  const openConnectPage = () => {
    track('connect_open');
    navigate({ view: 'connect' });
  };
  const openPage = (page: 'about' | 'podcast' | 'connect') =>
    page === 'about' ? openAboutPage() : page === 'podcast' ? openPodcastPage() : openConnectPage();
  /* From the About page's floating nav: back home, then to a section
     (or the top) once the homepage has faded back in. */
  const leaveAboutTo = (sectionId: string | null) => {
    goHome();
    window.setTimeout(() => (sectionId ? scrollToSection(sectionId) : scrollToTop()), 520);
  };

  const ActiveCase = activeProjectId ? CASE_STUDY_REGISTRY[activeProjectId] : null;
  const goToNextCase = () => {
    if (!activeProjectId) return;
    const keys = Object.keys(CASE_STUDY_REGISTRY).filter((k) => !HIDDEN_PROJECTS.has(k));
    const nextKey = keys[(keys.indexOf(activeProjectId) + 1) % keys.length];
    track('case_study_open', { id: nextKey, from: 'next' });
    navigate({ view: 'case', id: nextKey });
  };

  /* the slide replaces the pages' own fade where the browser has it */
  const slides = canSlide();
  const Pages = slides ? Fragment : AnimatePresence;

  return (
    <div ref={containerRef} className="relative min-h-screen bg-black selection:bg-[#4AF2E5] selection:text-[#0A0A0A]" style={{ position: 'relative', overflowX: 'clip' }}>
      {/* A case study sits outside AnimatePresence on purpose. It owns
          dozens of motion children, so the exit orchestration never
          finished: the outgoing overlay stayed mounted at opacity 0 while
          the incoming one queued behind it, and pressing Next left a black
          screen. Mounting on the project id gives each case a clean fade-in
          and lets the old one leave immediately. */}
      <Suspense fallback={null}>
        {ActiveCase && (
          <ActiveCase
            key={activeProjectId}
            onBack={closeProject}
            onNext={goToNextCase}
          />
        )}

        <Pages>
          {aboutPageOpen && <AboutPage key="about-page" onBack={closeAboutPage} onNavigate={leaveAboutTo} onPage={openPage} />}
          {podcastPageOpen && <PodcastPage key="podcast-page" onBack={goHome} onNavigate={leaveAboutTo} onPage={openPage} />}
          {connectPageOpen && <ConnectPage key="connect-page" onBack={goHome} onNavigate={leaveAboutTo} onPage={openPage} />}
        </Pages>
      </Suspense>


      {/* Under an open case study or the About page the homepage fades out
          and then goes invisible, so the browser stops painting it, and
          the Projects card animations pause. */}
      <main
        className={`relative z-10 ${slides ? '' : 'transition-[opacity,visibility] duration-500'} ${
          overlayOpen ? 'opacity-0 invisible pointer-events-none' : 'opacity-100 visible'
        }`}
      >
        <Navigation onOpenAboutPage={openAboutPage} onOpenPodcastPage={openPodcastPage} onOpenConnectPage={openConnectPage} />
        {/* the sections stack: each pins and the next slides over it. The
            work pins its own cards, so it scrolls straight through. */}
        <div className="relative isolate">
          <StackLayer order={1} pin hold={0.4}>
            <PremiumHero />
          </StackLayer>
          <StackLayer order={2} pin cover>
            <HeroMessages />
          </StackLayer>
          <StackLayer order={3} pin cover>
            <BrandsStats />
          </StackLayer>
          <StackLayer order={4}>
            <Projects onProjectClick={openProject} paused={overlayOpen} />
          </StackLayer>
        </div>
        <div className="relative isolate">
          <StackLayer order={1} pin>
            <LeadershipStrategy />
          </StackLayer>
          <StackLayer order={2} pin cover>
            <Testimonials />
          </StackLayer>
          <StackLayer order={3} pin cover>
            <ProofOfPresence />
          </StackLayer>
          <StackLayer order={4} pin cover>
            <Articles />
          </StackLayer>
          <StackLayer order={5} cover>
            <Footer onOpenAboutPage={openAboutPage} onOpenPodcastPage={openPodcastPage} onOpenConnectPage={openConnectPage} />
          </StackLayer>
        </div>
      </main>
      <ConsentBanner />
    </div>
  );
}
