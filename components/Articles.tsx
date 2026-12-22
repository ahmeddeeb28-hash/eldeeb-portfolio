import { motion } from 'motion/react';
import { ArrowRight, Calendar } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { useLang } from '../lib/i18n';

/* ────────────────────────────────────────────────────────────────────────
 * ARTICLE IMAGES
 * Drop files in `public/images/articles/` — see README there.
 * ──────────────────────────────────────────────────────────────────────── */
const ARTICLE_IMAGES = {
  // Article 1 — "Design Critique Fundamentals"
  designCritique:
    'https://images.unsplash.com/photo-1676276374429-3902f2666824',
  // Article 2 — "Mastering the Art of Asking Targeted Questions"
  targetedQuestions:
    'https://images.unsplash.com/photo-1713942590288-1468a2d88ee4',
  // Article 3 — "Redefining Design Leadership"
  designLeadership:
    'https://images.unsplash.com/photo-1624555130296-e551faf8969b',
} as const;

/* Each card is a real anchor rather than a clickable <article> calling
   window.open, so it is reachable by keyboard, announced as a link,
   and supports middle-click / copy-link like any other link. */
const ARTICLES = [
  {
    href: 'https://medium.com/@ahmedmohammedeldeeb/design-critique-fundamentals-part-1-1fc08a15674',
    image: ARTICLE_IMAGES.designCritique,
    tag: 'Critique',
    meta: ['Medium', 'Part 1'],
    title: 'Design Critique Fundamentals',
    summary:
      "Part 1 on design critique: how to give feedback, how to take it, and how to structure it.",
  },
  {
    href: 'https://medium.com/design-bootcamp/mastering-the-art-of-asking-targeted-questions-c6e5fd2f5b87',
    image: ARTICLE_IMAGES.targetedQuestions,
    tag: 'Research',
    meta: ['Design Bootcamp', 'Medium'],
    title: 'Mastering the Art of Asking Targeted Questions',
    summary:
      'How to ask focused questions that get useful answers, from users and from product teams.',
  },
  {
    href: 'https://medium.com/@ahmedmohammedeldeeb/redefining-design-leadership-navigating-uncharted-responsibilities-114c5ce3ba0c',
    image: ARTICLE_IMAGES.designLeadership,
    tag: 'Leadership',
    meta: ['Medium', 'Leadership'],
    title: 'Redefining Design Leadership: Navigating Uncharted Responsibilities',
    summary:
      'How the design lead role changes, from craft to strategy and mentoring, and the responsibilities nobody prepares you for.',
  },
] as const;

const ARTICLES_AR = [
  { tag: 'نقد التصميم', meta: ['ميديوم', 'الجزء الأول'], title: 'أساسيات نقد التصميم', summary: 'الجزء الأول عن نقد التصميم: كيف تقدّم الملاحظة، وكيف تتلقاها، وكيف ترتّبها.' },
  { tag: 'البحث', meta: ['Design Bootcamp', 'ميديوم'], title: 'فن طرح الأسئلة الدقيقة', summary: 'كيف تطرح أسئلة محددة تحصل منها على إجابات مفيدة، من المستخدمين ومن فرق المنتج.' },
  { tag: 'القيادة', meta: ['ميديوم', 'القيادة'], title: 'إعادة تعريف قيادة التصميم: مسؤوليات لم يُعدّك لها أحد', summary: 'كيف يتغير دور قائد التصميم من الحرفة إلى الاستراتيجية والإرشاد، والمسؤوليات التي لا يُعدّك لها أحد.' },
] as const;

export function Articles() {
  const { tr, isAr } = useLang();
  return (
    <section id="articles-activities" className="bg-black py-[88px] border-t border-white/[0.03]">
      <div className="container mx-auto px-10 max-w-[1560px]">
        <SectionHeader
          title={tr("Articles.", "مقالات.")}
          subtitle={tr("What I’ve written on Medium about design critique, asking better questions and design leadership.", "ما كتبته بالإنجليزية على ميديوم عن نقد التصميم، وطرح الأسئلة الدقيقة، وقيادة التصميم.")}
        />

        {/* Articles Grid - Editorial Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          {ARTICLES.map((en, i) => {
            const article = isAr ? { ...en, ...ARTICLES_AR[i] } : en;
            return (
            <motion.a
              key={article.href}
              href={article.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.1 }}
              className="group flex flex-col h-full no-underline rounded-[32px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#4AF2E5]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] mb-8 bg-[#111] border border-white/[0.08]">
                <img
                  src={article.image}
                  alt=""
                  className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000 ease-[0.22, 1, 0.36, 1]"
                  loading="lazy"
                />
                <div className="absolute bottom-6 start-6 z-10">
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-black px-3 py-1 text-[13px] font-medium text-white/75">
                    {article.tag}
                  </span>
                </div>
              </div>

              <div className="flex flex-col flex-grow">
                <div className="flex items-center gap-4 mb-4 text-white/50 text-[13px] font-medium">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{article.meta[0]}</span>
                  </div>
                  <span className="w-1 h-1 rounded-full bg-white/10" />
                  <span>{article.meta[1]}</span>
                </div>
                <h3 className="text-white text-2xl md:text-3xl font-semibold leading-tight tracking-[-0.02em] rtl:leading-snug mb-4 group-hover:text-[#4AF2E5] transition-colors duration-500">
                  {article.title}
                </h3>
                <p className="text-white/40 text-lg leading-relaxed font-medium mb-8 flex-grow">
                  {article.summary}
                </p>
                <div className="pt-6 border-t border-white/[0.05] flex items-center justify-between group-hover:border-[#4AF2E5]/20 transition-colors">
                  <span className="text-white/70 group-hover:text-white transition-colors text-[15px] font-medium">
                    {tr('Read article', 'اقرأ المقال')}
                    <span className="sr-only"> on Medium (opens in a new tab)</span>
                  </span>
                  <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center transform group-hover:translate-x-2 rtl:group-hover:-translate-x-2 group-hover:border-[#4AF2E5]/40 transition-all duration-500">
                    <ArrowRight className="w-5 h-5 text-white/40 group-hover:text-white rtl:-scale-x-100" />
                  </div>
                </div>
              </div>
            </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
