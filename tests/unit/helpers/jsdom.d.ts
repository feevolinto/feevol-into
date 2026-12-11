// jsdom ships no types and @types/jsdom is not installed. This declares the one part the
// test helper uses, so no new dependency is needed.
declare module "jsdom" {
  export class JSDOM {
    constructor(html?: string);
    readonly window: Window & typeof globalThis;
  }
}
