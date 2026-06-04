import Image from 'next/image';

/**
 * God's Tribe Church brand lockup.
 * Uses the circular logo mark from the brand guidelines (page 3).
 * `tone` controls which logo variant renders on which background:
 *   - "dark"  → original black mark, for white/paper backgrounds
 *   - "light" → white mark, for navy / brick / dark photo backgrounds
 */
export function Brand({
  small = false,
  tone = 'light',
  showWordmark = true,
}: {
  small?: boolean;
  tone?: 'dark' | 'light';
  showWordmark?: boolean;
}) {
  const src = tone === 'light' ? '/brand/logo-mark-white.png' : '/brand/logo-mark.png';
  const size = small ? 36 : 48;
  return (
    <div className="flex items-center gap-3">
      <Image
        src={src}
        alt="God's Tribe Church"
        width={size * 2}
        height={size * 2}
        priority
        style={{ width: size, height: size }}
      />
      {showWordmark && (
        <div className="leading-tight">
          <div className={`font-display font-bold ${tone === 'light' ? 'text-white' : 'text-navy-700'} ${small ? 'text-base' : 'text-lg'}`}>
            GOD&apos;S TRIBE
          </div>
          <div className={`brand-lockup text-[10px] mt-1 ${tone === 'light' ? 'text-stone-300' : 'text-ink-500'}`}>
            Church · Dar es Salaam
          </div>
        </div>
      )}
    </div>
  );
}
