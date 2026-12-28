import { expect, test } from "vitest";

import { describeCatch } from "@/components/chapters/competitions/describeCatch";

test.each([
  ["Yellowfin Tuna 500kg", "500 kg of yellowfin tuna, needs cold storage"],
  ["Bangus, 1,200 Kilos", "1,200 kg of bangus, needs cold storage"],
  ["80 kg of squid", "80 kg of squid, needs cold storage"],
  ["tuna", "Your catch: tuna"],
  ["500kg", "Your catch: 500kg"],
  ["Tuna 5kg and squid 2kg", "Your catch: Tuna 5kg and squid 2kg"],
])("%s", (text, expected) => {
  expect(describeCatch(text)).toBe(expected);
});
