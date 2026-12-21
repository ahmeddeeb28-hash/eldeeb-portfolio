import { Linkedin, Mail, ArrowUpRight, PenLine, Users } from 'lucide-react';
import { motion, useInView } from 'motion/react';
import { useRef, useState } from 'react';
import { SECTION_IDS, scrollToSection } from '../lib/scrollToSection';
import { useLang } from '../lib/i18n';

const CONTACT_EMAIL = 'mailto:ahmeddeeb28@gmail.com';

function AnimatedLetters({ text, delay = 0, words = false }: { text: string; delay?: number; words?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <span ref={ref} className="inline-block">
      {/* Arabic letters join, so Arabic animates word by word */}
      {(words ? text.split(/(\s+)/) : text.split('')).map((char, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 60, rotateX: -90 }}
          animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
          transition={{
            duration: 0.8,
            delay: delay + i * 0.03,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
          style={{ transformOrigin: 'bottom' }}
        >
          {/^\s+$/.test(char) ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
}

interface FooterProps {
  onOpenAboutPage?: () => void;
  onOpenPodcastPage?: () => void;
  onOpenConnectPage?: () => void;
}

export function Footer({ onOpenAboutPage, onOpenPodcastPage, onOpenConnectPage }: FooterProps) {
  const { tr } = useLang();
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-60px' });
  const [hoveredSocial, setHoveredSocial] = useState<number | null>(null);
  const [currentYear] = useState(new Date().getFullYear());

  const socialLinks = [
    { icon: Linkedin, href: 'https://www.linkedin.com/in/el-deeb-39032b131/', label: 'LinkedIn' },
    { icon: PenLine, href: 'https://medium.com/@ahmedmohammedeldeeb', label: 'Medium' },
    { icon: Users, href: 'https://adplist.org/mentors/ahmad-el-deeb', label: 'ADPList mentorship' },
    { icon: Mail, href: CONTACT_EMAIL, label: 'Email' },
  ];

  /* Mirrors the top nav so the footer never points somewhere the
     page does not have. About opens the Director's Cut overlay;
     Contact is the same mailto as the CTA above. */
  const navLinks: { label: string; href: string; onClick?: () => void }[] = [
    { label: tr('Work', 'أعمالي'), href: `#${SECTION_IDS.work}`, onClick: () => scrollToSection(SECTION_IDS.work) },
    { label: tr('My story', 'قصتي'), href: '/about', onClick: onOpenAboutPage },
    { label: tr('Podcast', 'البودكاست'), href: '/podcast', onClick: onOpenPodcastPage },
    // Hidden with the Mentorship section in App.tsx — restore together.
    // { label: 'Mentorship', href: `#${SECTION_IDS.mentorship}`, onClick: () => scrollToSection(SECTION_IDS.mentorship) },
    { label: tr('Speaking', 'محاضرات'), href: `#${SECTION_IDS.speaking}`, onClick: () => scrollToSection(SECTION_IDS.speaking) },
    { label: tr('Articles', 'مقالات'), href: `#${SECTION_IDS.articles}`, onClick: () => scrollToSection(SECTION_IDS.articles) },
    { label: tr('Connect', 'روابطي'), href: '/connect', onClick: onOpenConnectPage },
    { label: tr('Email me', 'راسلني'), href: CONTACT_EMAIL },
  ];

  return (
    <footer
      id="footer-section-lock"
      data-track-area="footer"
      className="footer-locked relative overflow-hidden bg-black"
      style={{ paddingTop: '88px', paddingBottom: '0' }}
    >
      <div ref={sectionRef} className="relative z-10">
        {/* Main CTA Section */}
        <div className="container mx-auto px-10 max-w-[1560px] text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
            style={{ marginBottom: '48px' }}
          >
            {/* Availability */}
            <motion.span
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-[13px] font-medium text-white/75"
              style={{ marginBottom: '40px' }}
            >
              {tr('Available for projects', 'متاح لمشاريع جديدة')}
            </motion.span>

            {/* Giant animated headline */}
            <h2
              style={{
                fontSize: 'clamp(48px, 8vw, 120px)',
                fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                fontWeight: '800',
                color: 'white',
                letterSpacing: '-0.05em',
                lineHeight: '1.0',
                marginBottom: '32px',
              }}
            >
              <AnimatedLetters text={tr('Want to work', 'هل تريد أن')} delay={0.3} words />
              <br />
              <span style={{ color: 'rgba(255,255,255,0.42)' }}>
                <AnimatedLetters text={tr('together?', 'نعمل معًا؟')} delay={0.6} words />
              </span>
            </h2>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{
                fontSize: '17px',
                lineHeight: '1.7',
                color: 'rgba(255,255,255,0.6)',
                fontWeight: '400',
                maxWidth: '480px',
                marginBottom: '48px',
              }}
            >
              {tr('If you’re hiring or need help with a product, email me.', 'إن كنت توظّف أو تحتاج مساعدة في منتج، راسلني.')}
            </motion.p>

            {/* CTA Button */}
            <motion.a
              href={CONTACT_EMAIL}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 1, ease: [0.22, 1, 0.36, 1] }}
              className="group inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-white text-black text-[15px] font-semibold transition-colors hover:bg-white/90"
              style={{ marginBottom: '64px' }}
            >
              {tr('Email me', 'راسلني')}
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
            </motion.a>
          </motion.div>

          {/* Navigation Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.9, delay: 1.1 }}
            className="flex flex-wrap items-center justify-center gap-8"
            style={{ marginBottom: '48px' }}
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (!link.onClick) return;
                  e.preventDefault();
                  link.onClick();
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 1.2 + i * 0.06 }}
                className="text-white/60 hover:text-white text-[15px] font-medium no-underline transition-colors duration-300"
              >
                {link.label}
              </motion.a>
            ))}
          </motion.div>

          <div aria-hidden className="h-px w-full bg-white/10" />

          {/* Social + Bottom Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.9, delay: 1.3 }}
            className="flex flex-col items-center gap-8"
            style={{ paddingTop: '40px', paddingBottom: '48px' }}
          >
            {/* Social Icons */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  {...(social.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onMouseEnter={() => setHoveredSocial(index)}
                  onMouseLeave={() => setHoveredSocial(null)}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative flex items-center justify-center transition-all duration-400"
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '14px',
                    background:
                      hoveredSocial === index
                        ? 'rgba(200,140,70,0.08)'
                        : 'rgba(255,255,255,0.03)',
                    border:
                      hoveredSocial === index
                        ? '1px solid rgba(200,140,70,0.2)'
                        : '1px solid rgba(255,255,255,0.06)',
                    color:
                      hoveredSocial === index
                        ? 'rgba(200,150,80,0.9)'
                        : 'rgba(255,255,255,0.35)',
                  }}
                >
                  <social.icon style={{ width: 18, height: 18 }} />
                </motion.a>
              ))}
            </div>

            {/* Copyright */}
            <p className="text-white/40 text-[13px]">
              © {currentYear} {tr('Ahmad Eldeeb.', 'أحمد الديب.')}
            </p>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
