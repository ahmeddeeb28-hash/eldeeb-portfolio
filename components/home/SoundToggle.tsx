import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../lib/i18n';
import { spaceSound } from '../../lib/spaceSound';

/* The sound control, top right. Shown only when there is a track to play. Off until pressed. While it plays, its four
   bars move with the music itself. `hold` quiets it behind an open page. */
export function SoundToggle({ hold }: { hold?: boolean }) {
  const { tr } = useLang();
  const [on, setOn] = useState(spaceSound.isOn());
  const bars = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => void spaceSound.available().then(setReady), []);
  useEffect(() => spaceSound.subscribe(setOn), []);
  useEffect(() => spaceSound.hold(!!hold), [hold]);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const loop = () => {
      const b = spaceSound.bands();
      bars.current?.querySelectorAll<HTMLElement>('i').forEach((el, i) => (el.style.transform = `scaleY(${0.25 + b[i] * 0.75})`));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={() => (on ? spaceSound.stop() : void spaceSound.start())}
      aria-pressed={on}
      aria-label={on ? tr('Mute the music', 'كتم الموسيقى') : tr('Play the music', 'تشغيل الموسيقى')}
      title={on ? tr('Mute the music', 'كتم الموسيقى') : tr('Play the music', 'تشغيل الموسيقى')}
      className="fixed right-4 top-[86px] z-[45] flex h-11 items-center gap-2.5 rounded-full bg-[#0B0C0F]/85 pe-4 ps-3.5 text-[13px] font-medium text-white/85 outline-none backdrop-blur transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#F2BE6E] lg:right-6 lg:top-7"
      style={{ boxShadow: `inset 0 0 0 1px ${on ? 'rgba(242,190,110,0.7)' : 'rgba(255,255,255,0.16)'}`, fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      <span ref={bars} aria-hidden className="flex h-4 items-end gap-[3px]">
        {[0.45, 0.9, 0.6, 0.3].map((h, i) => (
          <i key={i} className="block w-[3px] origin-bottom rounded-full" style={{ height: '100%', transform: `scaleY(${on ? 0.3 : h * 0.6})`, background: on ? '#F2BE6E' : 'rgba(255,255,255,0.55)' }} />
        ))}
      </span>
      <span className="hidden sm:inline">{on ? tr('Sound on', 'الصوت يعمل') : tr('Sound off', 'الصوت متوقف')}</span>
    </button>
  );
}
