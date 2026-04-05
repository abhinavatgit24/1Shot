type OneShotWordmarkProps = {
  /** header: nav bar · hero: auth screen · inline: compact rows */
  variant?: 'header' | 'hero' | 'inline';
  /** Softer colors for secondary surfaces */
  muted?: boolean;
  className?: string;
};

const sizes: Record<NonNullable<OneShotWordmarkProps['variant']>, string> = {
  header: 'text-[1.4rem] sm:text-2xl',
  hero: 'text-3xl sm:text-[2.125rem]',
  inline: 'text-sm sm:text-base',
};

/**
 * Text-only “1shot” — readable Outfit wordmark with air between letters.
 */
export default function OneShotWordmark({
  variant = 'header',
  muted = false,
  className = '',
}: OneShotWordmarkProps) {
  const oneClass = muted ? 'text-zinc-400 tracking-[0.06em]' : 'text-zinc-100 tracking-[0.06em]';
  const shotClass = muted
    ? 'text-red-400/90 ml-[0.3em] tracking-[0.14em]'
    : 'text-red-500 ml-[0.3em] tracking-[0.14em]';

  return (
    <span
      className={`font-display font-semibold select-none leading-none ${sizes[variant]} ${className}`}
      aria-label="1shot"
    >
      <span className={oneClass}>1</span>
      <span className={shotClass}>shot</span>
    </span>
  );
}
