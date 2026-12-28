/** Where each "Feevol Into" is printed: down the left strap, up the right one. */
const prints = [
  "translate(32.3 23.7) rotate(70.7)",
  "translate(67.9 125.4) rotate(70.7)",
  "translate(159.1 108) rotate(-70.7)",
  "translate(123.5 209.7) rotate(-70.7)",
];

const hook = "M110 277.9c-12.1 0-14.3 9.9-14.3 17.6 0 13.2 5.5 20.9 14.3 20.9s14.3-6.6 14.3-16.5";

/** Two straps, the stitched end and the clip. Decoration. */
export function Lanyard({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 322" fill="none" className={className}>
      <defs>
        <linearGradient id="lanyard-metal">
          <stop stopColor="#f2f3f5" />
          <stop offset={0.5} stopColor="#a9acb3" />
          <stop offset={1} stopColor="#e3e5e9" />
        </linearGradient>
      </defs>
      <g stroke="#b5393d" strokeWidth={2.2} strokeLinejoin="round">
        <path d="m169.35 1.1 35.3 12.36-77 220-35.3-12.36z" fill="#7b1113" />
        <path d="M15.35 13.46 50.65 1.1l77 220-35.3 12.36z" fill="#7b1113" />
        <rect x={88} y={218.5} width={44} height={37.4} rx={5.5} fill="#5d0c0e" />
      </g>
      <path
        d="M94.6 226.2h30.8M94.6 248.2h30.8"
        stroke="#e8b9ba"
        strokeWidth={1.65}
        strokeDasharray="3.08"
        strokeDashoffset={1.54}
      />
      <g fill="url(#lanyard-metal)" stroke="#6d7077" strokeWidth={1.65}>
        <rect x={92.4} y={253.7} width={35.2} height={11} rx={5.5} />
        <rect x={104.5} y={263.6} width={11} height={13.2} rx={2.2} />
      </g>
      <g strokeLinecap="round">
        <path d={hook} stroke="#6d7077" strokeWidth={8.8} />
        <path d={hook} stroke="#d5d7dc" strokeWidth={5.5} />
        <path d="m111.1 279 13.2 19.8" stroke="#6d7077" strokeWidth={6.6} />
        <path d="m111.1 279 13.2 19.8" stroke="#eceef1" strokeWidth={3.85} />
      </g>
      <g className="fill-white font-sans font-semibold" fontSize={15.4}>
        {prints.map((transform) => (
          <text key={transform} transform={transform}>
            Feevol Into
          </text>
        ))}
      </g>
    </svg>
  );
}
