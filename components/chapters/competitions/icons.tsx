import type { ReactNode } from "react";

type IconProps = { className?: string };

/** Decorative line icons, sized by the caller. */
function LineIcon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function FishIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M1 12C4 7.5 8 6 11 6c3 0 5.5 1.8 7.3 4.2L23 7v10l-4.7-3.2C16.5 16.2 14 18 11 18c-3 0-7-1.5-10-6Zm6.5-2.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"
      />
    </svg>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 20V4M5 11l7-7 7 7" />
    </LineIcon>
  );
}

export function TrendIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m3 17 6-6 4 4 8-9M15 6h6v6" />
    </LineIcon>
  );
}

export function BoxIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3ZM3.5 7.3 12 12l8.5-4.7M12 12v9.5" />
    </LineIcon>
  );
}

export function NetworkIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="5" r="2.5" />
      <circle cx="5" cy="19" r="2.5" />
      <circle cx="19" cy="19" r="2.5" />
      <path d="M12 7.5V13M12 13l-5.4 4.1M12 13l5.4 4.1" />
    </LineIcon>
  );
}

export function TradeIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 8h18l-4-4M21 16H3l4 4" />
    </LineIcon>
  );
}

export function StoreIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 3h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 12v9h14v-9M10 21v-5h4v5" />
    </LineIcon>
  );
}
