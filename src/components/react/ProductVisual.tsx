import { useMemo, useState } from 'react';
import { resolveProductImage } from '@/config/productImages';
import { schematicSvg, type SchematicSpec } from '@/lib/schematic';

interface Props {
  spec: SchematicSpec;
  seriesKey: string;
  modelNo?: string;
  alt: string;
  className?: string;
}

/** Island version of ProductVisual.astro: photo if assigned, schematic otherwise or on load error. */
export default function ProductVisual({ spec, seriesKey, modelNo, alt, className = '' }: Props) {
  const src = resolveProductImage({ seriesKey, modelNo });
  const [failed, setFailed] = useState(false);
  const svg = useMemo(() => schematicSvg(spec), [spec.mountingType, spec.isTwin, spec.tread, spec.diameterMm, spec.widthMm, spec.totalHeightMm, spec.label]);
  return (
    <div className={`visual-frame ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          width={1600}
          height={1200}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain p-[6%]"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: svg }} />
      )}
    </div>
  );
}
