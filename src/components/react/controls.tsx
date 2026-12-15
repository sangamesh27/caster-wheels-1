import { siteConfig, type BracketVariant } from '@/config/siteConfig';

export const VARIANTS = siteConfig.bracketVariants;
export const VARIANT_SHORT: Record<BracketVariant, string> = {
  Swivel: 'Swivel',
  'Swivel with Total Lock': 'Swivel + Lock',
  Fixed: 'Fixed',
};

export function VariantSelect({
  value,
  onChange,
  size = 'sm',
  label = 'Bracket configuration',
  className = '',
}: {
  value: BracketVariant;
  onChange: (v: BracketVariant) => void;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}) {
  return (
    <select
      aria-label={label}
      className={`field ${size === 'sm' ? 'field-sm' : ''} ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value as BracketVariant)}
    >
      {VARIANTS.map((v) => (
        <option key={v} value={v}>
          {size === 'sm' ? VARIANT_SHORT[v] : v}
        </option>
      ))}
    </select>
  );
}

export function QtyInput({
  value,
  onChange,
  size = 'sm',
  label = 'Quantity',
  className = '',
  id,
}: {
  id?: string;
  value: number;
  onChange: (n: number) => void;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}) {
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={1}
      step={1}
      aria-label={label}
      className={`field num ${size === 'sm' ? 'field-sm w-16' : 'w-24'} text-right ${className}`}
      value={Number.isFinite(value) ? value : ''}
      onChange={(e) => onChange(e.target.valueAsNumber)}
      onBlur={(e) => {
        if (!(e.target.valueAsNumber >= 1)) onChange(1);
      }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
