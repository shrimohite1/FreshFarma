import React from 'react';

type ButtonVariant = 'emerald' | 'amber' | 'surface' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  emerald: 'ff-btn-green rounded-full font-semibold',
  amber: 'ff-btn-amber rounded-full font-semibold',
  surface: 'ff-btn-surface rounded-full font-semibold',
  ghost:
    'rounded-full font-semibold text-stone-600 dark:text-stone-300 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/50 transition',
};

const BUTTON_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[44px] px-4.5 py-2.5 text-xs sm:text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm',
};

/**
 * Daylight tactile action button constrained to Botanical Emerald and Harvest Amber tokens.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'emerald',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ff-focus ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: 'emerald' | 'amber';
}

/**
 * Filter chip with active emerald or amber gradient treatment.
 */
export const Chip: React.FC<ChipProps> = ({
  active = false,
  tone = 'emerald',
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const activeStyle = tone === 'amber' ? 'ff-btn-amber' : 'ff-btn-green';
  const inactiveStyle =
    'ff-btn-surface text-stone-700 dark:text-stone-200 hover:text-emerald-700 dark:hover:text-emerald-300';

  return (
    <button
      type={type}
      className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 cursor-pointer ff-focus ${
        active ? activeStyle : inactiveStyle
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

/**
 * Elevated daylight surface block with crisp stone border and layered subtle shadow.
 */
export const Card: React.FC<CardProps> = ({
  interactive = false,
  className = '',
  children,
  ...rest
}) => (
  <div
    className={`${interactive ? 'ff-card-3d' : 'ff-raised rounded-2xl'} ${className}`}
    {...rest}
  >
    {children}
  </div>
);

type BadgeTone = 'emerald' | 'amber' | 'glass' | 'dark';

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}

const BADGE_TONES: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60',
  amber: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
  glass: 'bg-white/95 dark:bg-stone-900/90 text-emerald-800 dark:text-emerald-300 backdrop-blur-md shadow-xs',
  dark: 'bg-stone-900/85 text-white backdrop-blur-md',
};

/**
 * Semantic rounded badge constrained strictly to Emerald and Amber tones.
 */
export const Badge: React.FC<BadgeProps> = ({
  tone = 'emerald',
  className = '',
  children,
}) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-tight ${BADGE_TONES[tone]} ${className}`}
  >
    {children}
  </span>
);

export interface SegmentedOption<T extends string> {
  id: T;
  label: React.ReactNode;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Clean stone segmented control track with crisp white elevated active pill.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedControlProps<T>): React.ReactElement {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`ff-inset p-1 rounded-full inline-flex items-center gap-1 ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-label={opt.ariaLabel}
            aria-pressed={isActive}
            onClick={() => onChange(opt.id)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ff-focus ${
              isActive
                ? 'bg-white dark:bg-[#1E2E26] text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
