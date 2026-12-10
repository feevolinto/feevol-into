import type { ReactNode } from "react";

import "@/styles/globals.css";

// Bare scaffold (FI-001). Dev C replaces this file in FI-018.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
