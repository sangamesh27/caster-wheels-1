import { siteConfig, type BracketVariant } from '@/config/siteConfig';

export const VARIANTS = siteConfig.bracketVariants;

export function VariantSelect({ value, onChange, label, className = '' }: {
  value: BracketVariant;
  onChange: (v: BracketVariant) => void;
  label: string;
  className?: string;
}) {
  return (
    <select aria-label={label} className={`field field-sm ${className}`} value={value} onChange={(e) => onChange(e.target.value as BracketVariant)}>
      {VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
    </select>
  );
}

/** Swivel / Total Lock / Fixed as radio tiles. */
export function VariantPicker({ value, onChange, name }: { value: BracketVariant; onChange: (v: BracketVariant) => void; name: string }) {
  return (
    <fieldset>
      <legend className="label">Bracket configuration</legend>
      <div className="grid grid-cols-3 gap-2">
        {VARIANTS.map((v) => (
          <label
            key={v}
            className={`flex min-h-12 cursor-pointer items-center justify-center rounded border px-2 py-1.5 text-center text-[13px] leading-tight font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-red ${
              value === v ? 'border-navy bg-navy text-white' : 'border-line-2 bg-white text-ink hover:border-navy'
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === v} onChange={() => onChange(v)} />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function QtyInput({ value, onChange, id, label = 'Quantity', className = '' }: {
  value: number;
  onChange: (n: number) => void;
  id?: string;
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
      aria-label={id ? undefined : label}
      className={`field num ${className}`}
      value={Number.isFinite(value) ? value : ''}
      onChange={(e) => onChange(e.target.valueAsNumber)}
      onBlur={(e) => { if (!(e.target.valueAsNumber >= 1)) onChange(1); }}
    />
  );
}
