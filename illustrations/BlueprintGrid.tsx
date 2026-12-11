import { useId } from "react";

import { a11yProps, cx, type IllustrationProps } from "./shared";

/**
 * BlueprintGrid (FI-016): a faint drafting grid for the Blueprint section's
 * background. It is drawn in px, not in a viewBox, so the squares never stretch:
 * it simply fills whatever box it is given. See illustrations/README.md.
 */

export interface BlueprintGridProps extends IllustrationProps {
  /** Size of one small square in px. */
  cell?: number;
  /** A heavier line every this many squares. */
  majorEvery?: number;
}

export function BlueprintGrid({ title, className, cell = 24, majorEvery = 5 }: BlueprintGridProps) {
  const minorId = useId();
  const majorId = useId();
  const major = cell * majorEvery;
  return (
    <svg
      className={cx("block size-full", className)}
      data-illustration="blueprint-grid"
      {...a11yProps(title)}
    >
      <defs>
        <pattern id={minorId} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <path d={`M${cell} 0H0V${cell}`} fill="none" stroke="var(--brand)" strokeOpacity="0.1" />
        </pattern>
        <pattern id={majorId} width={major} height={major} patternUnits="userSpaceOnUse">
          <rect width={major} height={major} fill={`url(#${minorId})`} />
          <path
            d={`M${major} 0H0V${major}`}
            fill="none"
            stroke="var(--brand)"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${majorId})`} />
    </svg>
  );
}
