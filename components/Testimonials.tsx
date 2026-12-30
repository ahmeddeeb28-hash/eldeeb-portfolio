import { motion, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import { Linkedin } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { Grain } from './home/Grain';
import { clamp01, useActive, useScene, useStill, useTrack } from './home/scenes';

/* ── Recommendations ─────────────────────────────────
   What people say about working with me, word for word from their
   recommendations and LinkedIn: the CEO at Sary, a design director,
   a growth director, a designer I worked beside, and three designers
   who reported to me. Long LinkedIn texts end at the last full
   sentence shown there; the full versions live on LinkedIn.

   Told as a night sky. Every person is a star. As you scroll, one lights,
   the sky takes its colour, and a line joins it to the one before, until
   the seven make one constellation. The talks that follow open at dawn.
   `key` is the part of the quote the light falls on, in their own words. */

const LINKEDIN_URL = 'https://www.linkedin.com/in/el-deeb-39032b131/details/recommendations/';

type Quote = { text: string; name: string; role: string; relation: string; tint: string; photo: string; key: string };

const QUOTES: Quote[] = [
  {
    text: 'His ability to distill complex data into actionable insights has been invaluable for our strategic decision-making. He has fostered a culture of innovation within our design team, enhancing collaboration and elevating our deliverables.',
    name: 'Mohammed Aldossary',
    photo: '/images/people/aldossary.webp',
    role: 'Co-founder & CEO at Sary · Ex Careem',
    relation: 'Worked together at Sary',
    tint: '#2DD4BF',
    key: 'distill complex data into actionable insights',
  },
  {
    text: 'Ahmed has the capacity to come up with creative solutions to complex problems and takes sound decisions based on his communication with PMs and his understanding of his team members’ needs, and has a positive attitude towards trying new things and is always willing to explore new challenges.',
    name: 'Yasser Nazmy',
    photo: '/images/people/nazmy.webp',
    role: 'Design Director at HungerStation, Delivery Hero',
    relation: 'Worked together',
    tint: '#F5C451',
    key: 'creative solutions to complex problems',
  },
  {
    text: 'Ahmad is an excellent lead, working with him was both comfortable and interesting! He is always attentive to detail, passionate about his work, and fully committed to everything he does! He has a great talent for organizing work, skillfully delegating tasks based on his team members’ individual strengths, while also fostering their professional growth, acting as a true mentor in the process.',
    name: 'Polina Kosheleva',
    photo: '/images/people/polina.webp',
    role: 'Senior Game UI Artist · UX Designer',
    relation: 'Reported to Ahmad directly',
    tint: '#8B85FF',
    key: 'acting as a true mentor in the process',
  },
  {
    text: 'Ahmed is an exceptional leader, and I feel incredibly fortunate to have been part of his team. Under his leadership, everything was well-organized, transparent, and clearly communicated. He created an environment where everyone felt supported, heard, and appreciated.',
    name: 'Sandra Mistal',
    photo: '/images/people/sandra.webp',
    role: 'UI Designer · 2D Artist, games',
    relation: 'Reported to Ahmad directly',
    tint: '#F472B6',
    key: 'everyone felt supported, heard, and appreciated',
  },
  {
    text: 'Ahmad’s adept management of report rituals, coupled with his exceptional efforts in customizing reports to reflect product performance, showcases his skill in integrating new cultural dynamics between design and product growth.',
    name: 'Asad Ali Shah',
    photo: '/images/people/asad.webp',
    role: 'Director of Growth · Advisor, business development',
    relation: 'Worked together',
    tint: '#A78BFA',
    key: 'integrating new cultural dynamics between design and product growth',
  },
  {
    text: 'I have had the pleasure to work under Ahmed’s management for many months, and his attention to detail, positive attitude and knowledge of UX and UI design both in the game industry and outside of it cannot be highlighted enough. Ahmed is a serious designer and a great manager, he would be a great addition to any team.',
    name: 'Axel Xiberras',
    photo: '/images/people/axel.webp',
    role: 'UX UI Designer',
    relation: 'Reported to Ahmad directly',
    tint: '#60A5FA',
    key: 'a serious designer and a great manager',
  },
  {
    text: 'Ahmed is one of those designers who gets to the heart of a problem and solves it elegantly and effectively. He didn’t just present findings; he defined what success looked like and showed exactly how our work would move the needle.',
    name: 'Mohamed Kamal',
    photo: '/images/people/kamal.webp',
    role: 'Senior Product Designer at HungerStation · ex-Sary',
    relation: 'Worked on the same team',
    tint: '#34D399',
    key: 'showed exactly how our work would move the needle',
  },
];

/* Arabic renderings of the same recommendations, same order. The
   originals are in English on LinkedIn; names and job titles stay as
   they are there. */
const QUOTES_AR: { text: string; relation: string }[] = [
  { text: 'قدرته على تحويل البيانات المعقدة إلى رؤى قابلة للتنفيذ كانت لا تُقدَّر بثمن في قراراتنا الاستراتيجية. زرع ثقافة الابتكار في فريق التصميم، فتحسّن التعاون وارتفع مستوى ما نقدّمه.', relation: 'عملنا معًا في ساري' },
  { text: 'لدى أحمد قدرة على ابتكار حلول خلّاقة للمشكلات المعقدة، ويتخذ قرارات سليمة مبنية على تواصله مع مديري المنتج وفهمه لاحتياجات فريقه. منفتح على تجربة الجديد، ومستعد دائمًا لخوض التحديات.', relation: 'عملنا معًا' },
  { text: 'أحمد قائد ممتاز، والعمل معه كان مريحًا وممتعًا في آن واحد. منتبه دائمًا للتفاصيل، شغوف بعمله، وملتزم بكل ما يقوم به. يجيد تنظيم العمل وتوزيع المهام حسب نقاط قوة كل فرد، ويهتم بنموّنا المهني، فكان مرشدًا حقيقيًا على الطريق.', relation: 'كانت في فريقه مباشرة' },
  { text: 'أحمد قائد استثنائي، وأشعر بأنني محظوظة جدًا لأنني كنت في فريقه. تحت قيادته كان كل شيء منظمًا وشفافًا وواضحًا. صنع بيئة يشعر فيها الجميع بالدعم، وبأن صوتهم مسموع وجهدهم مقدَّر.', relation: 'كانت في فريقه مباشرة' },
  { text: 'إدارة أحمد البارعة لطقوس التقارير، وجهده الاستثنائي في تخصيصها لتعكس أداء المنتج، يكشفان مهارته في بناء ثقافة جديدة تجمع التصميم بنمو المنتج.', relation: 'عملنا معًا' },
  { text: 'عملت تحت إدارة أحمد شهورًا طويلة، ولا تكفي الكلمات لوصف انتباهه للتفاصيل، وإيجابيته، ومعرفته بتصميم التجربة والواجهات داخل صناعة الألعاب وخارجها. أحمد مصمم جاد ومدير رائع، وسيكون إضافة لأي فريق.', relation: 'كان في فريقه مباشرة' },
  { text: 'أحمد من المصممين الذين يصلون إلى جوهر المشكلة ويحلّونها بأناقة وفعالية. لم يكتفِ بعرض النتائج، بل حدّد ما يعنيه النجاح، وأوضح كيف سيُحدث عملنا فرقًا حقيقيًا.', relation: 'عملنا في الفريق نفسه' },
];

/* where each star sits in the sky, in percent of its box */
const STARS = [
  { x: 12, y: 64 },
  { x: 27, y: 30 },
  { x: 43, y: 54 },
  { x: 55, y: 18 },
  { x: 69, y: 46 },
  { x: 80, y: 80 },
  { x: 91, y: 26 },
];
const N = QUOTES.length;

/* faint stars that never move, so the lit ones have a sky to sit in */
const DUST = Array.from({ length: 90 }, (_, i) => {
  const r = (k: number) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
  return { x: r(1) * 100, y: r(2) * 100, s: 0.5 + r(3) * 0.9, o: 0.18 + r(4) * 0.5 };
});

function Sky({ q, i, p }: { q: Quote; i: number; p: MotionValue<number> }) {
  // each colour fades up as its star lights, and hands over to the next
  const opacity = useTransform(p, (v) => {
    const t = v * N - i - 0.5;
    if ((i === 0 && t < 0) || (i === N - 1 && t > 0)) return 1;
    return clamp01(1.12 - Math.abs(t) * 1.12);
  });
  const { x } = STARS[i];
  return (
    <motion.div
      className="absolute inset-0"
      style={{
        opacity,
        background: `radial-gradient(48% 52% at ${x}% 20%, color-mix(in srgb, ${q.tint} 34%, transparent), transparent 74%), radial-gradient(70% 46% at ${100 - x}% 112%, color-mix(in srgb, ${q.tint} 24%, transparent), transparent 76%)`,
      }}
    />
  );
}

function Join({ i, p }: { i: number; p: MotionValue<number> }) {
  const a = STARS[i - 1];
  const b = STARS[i];
  const t = useTransform(p, (v) => clamp01((v * N - i + 0.3) / 0.45));
  const x2 = useTransform(t, [0, 1], [a.x, b.x]);
  const y2 = useTransform(t, [0, 1], [a.y, b.y]);
  const opacity = useTransform(t, [0, 0.05], [0, 1]);
  return <motion.line x1={a.x} y1={a.y} x2={x2} y2={y2} stroke="rgba(255,255,255,0.5)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" style={{ opacity }} />;
}

function Person({ q, relation }: { q: Quote; relation: string }) {
  return (
    <figcaption className="mt-5 md:mt-8">
      <span dir="ltr" className="block text-[17px] font-semibold text-white rtl:text-right">{q.name}</span>
      <span dir="ltr" className="mt-0.5 block text-[14px] leading-snug text-white/80 rtl:text-right md:text-[15px]">{q.role}</span>
      <span className="block text-[14px] leading-snug text-white/70 md:text-[15px]">{relation}</span>
    </figcaption>
  );
}

function Words({ text, q }: { text: string; q: Quote }) {
  const at = text.indexOf(q.key);
  if (at < 0) return <>“{text}”</>;
  return (
    <>
      “{text.slice(0, at)}
      <span style={{ color: `color-mix(in srgb, ${q.tint} 45%, #fff)`, textShadow: `0 0 0.9em color-mix(in srgb, ${q.tint} 70%, transparent)` }}>{q.key}</span>
      {text.slice(at + q.key.length)}”
    </>
  );
}

function Voice({ i, p }: { i: number; p: MotionValue<number> }) {
  const { isAr } = useLang();
  const q = QUOTES[i];
  const { come, go, opacity } = useScene(p, i, N);
  const y = useTransform([come, go], ([c, g]: number[]) => (1 - c) * 56 - g * 40);
  return (
    <motion.figure role="listitem" className="col-start-1 row-start-1 mx-auto w-full max-w-[60rem] md:text-center" style={{ opacity, y }}>
      <blockquote className="text-pretty font-medium tracking-[-0.018em] text-white/85" style={{ fontSize: 'clamp(1.02rem, min(2.35vw, 3.7svh), 2.15rem)', lineHeight: 1.36 }}>
        <Words text={isAr ? QUOTES_AR[i].text : q.text} q={q} />
      </blockquote>
      <Person q={q} relation={isAr ? QUOTES_AR[i].relation : q.relation} />
    </motion.figure>
  );
}

export function Testimonials() {
  const { tr, isAr } = useLang();
  const still = useStill();
  const track = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  const at = useActive(p, N);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / N) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  const header = (
    <div className="relative">
      <SectionHeader
        id="recommendations-title"
        title={tr('In their', 'بلسان')}
        flourish={<span className="text-white/70">{tr('words.', 'من عمل معي.')}</span>}
        subtitle={<span className="text-white/80">{tr('From Sary’s CEO, design and growth directors, and the designers who reported to me.', 'الرئيس التنفيذي لساري، ومديرو تصميم ونمو، ومصممون كانوا في فريقي. نقلتُ كلماتهم إلى العربية، والنص الأصلي على لينكدإن.')}</span>}
        marginBottom={0}
      />
      <p className="mt-3 text-center">
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-2 text-[15px] font-medium text-white/80 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white">
          <Linkedin aria-hidden className="h-4 w-4" />
          {tr('All on LinkedIn', 'اقرأها على لينكدإن')}
        </a>
      </p>
    </div>
  );

  if (still)
    return (
      <section id="recommendations" aria-labelledby="recommendations-title" className="relative bg-black py-24">
        {header}
        <div role="list" className="mx-auto mt-14 grid max-w-6xl gap-4 px-4 md:grid-cols-2 md:px-6">
          {QUOTES.map((q, i) => (
            <figure key={q.name} role="listitem" className="rounded-[28px] p-7 md:p-9" style={{ background: `radial-gradient(90% 80% at 20% 0%, color-mix(in srgb, ${q.tint} 26%, #101013), #101013 78%)` }}>
              <img src={q.photo} alt="" loading="lazy" width={56} height={56} className="mb-6 h-14 w-14 rounded-full object-cover" style={{ boxShadow: `0 0 0 2px ${q.tint}` }} />
              <blockquote className="text-[18px] leading-[1.5] text-white/85">
                <Words text={isAr ? QUOTES_AR[i].text : q.text} q={q} />
              </blockquote>
              <Person q={q} relation={isAr ? QUOTES_AR[i].relation : q.relation} />
            </figure>
          ))}
        </div>
      </section>
    );

  return (
    <section id="recommendations" aria-labelledby="recommendations-title" className="relative bg-black pt-[112px]">
      <div aria-hidden className="absolute inset-0">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {QUOTES.map((q, i) => (
            <Sky key={q.name} q={q} i={i} p={p} />
          ))}
          {DUST.map((d, i) => (
            <span key={i} className="absolute rounded-full bg-white" style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s * 2, height: d.s * 2, opacity: d.o }} />
          ))}
          <Grain />
        </div>
        {/* night falls gradually from the black page above */}
        <div className="absolute inset-x-0 top-0 h-[60svh] bg-gradient-to-b from-black to-transparent" />
      </div>
      {header}
      <div ref={track} className="relative h-[560svh]">
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-6 pb-8 pt-[84px] md:px-14 md:pb-12">
          {/* the constellation: each star is a person, and takes you to their words */}
          <div dir="ltr" className="relative mx-auto h-[24svh] w-full max-w-[1040px] flex-none md:h-[34svh]">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              {STARS.slice(1).map((_, i) => (
                <Join key={i} i={i + 1} p={p} />
              ))}
            </svg>
            {QUOTES.map((q, i) => {
              const on = i === at;
              const lit = i <= at;
              return (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={tr(`Read ${q.name}`, `اقرأ كلام ${q.name}`)}
                  aria-current={on || undefined}
                  className="group absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                  style={{ left: `${STARS[i].x}%`, top: `${STARS[i].y}%`, zIndex: on ? 2 : 1 }}
                >
                  {/* its light */}
                  <span className="absolute h-[190px] w-[190px] rounded-full transition-[opacity,transform] duration-700" style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${q.tint} 62%, transparent), transparent)`, opacity: on ? 1 : 0, transform: `scale(${on ? 1 : 0.4})` }} />
                  {/* a dot until it lights, then a face */}
                  <span className={`absolute h-2 w-2 rounded-full bg-white transition-opacity duration-500 ${lit ? 'opacity-0' : 'opacity-60 group-hover:opacity-100'}`} />
                  <img
                    src={q.photo}
                    alt=""
                    width={72}
                    height={72}
                    loading="lazy"
                    className="absolute h-[52px] w-[52px] max-w-none rounded-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-[72px] md:w-[72px]"
                    style={{ boxShadow: `0 0 0 2px ${q.tint}`, opacity: lit ? 1 : 0, transform: `scale(${on ? 1 : lit ? 0.58 : 0.2})` }}
                  />
                </button>
              );
            })}
          </div>
          <div role="list" aria-label={tr('Recommendations', 'التوصيات')} className="grid min-h-0 flex-1 items-center">
            {QUOTES.map((q, i) => (
              <Voice key={q.name} i={i} p={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
