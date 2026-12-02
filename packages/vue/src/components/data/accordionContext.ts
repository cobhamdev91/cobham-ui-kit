import type { InjectionKey, Ref } from 'vue';

/** Injection context shared between `Accordion` and `AccordionItem`. */
export interface AccordionContext {
  openValues: Readonly<Ref<string[]>>;
  toggleItem: (value: string) => void;
  defaultLazy: Readonly<Ref<boolean>>;
}

/** Injection key for coordinating collapsible accordion items. */
export const ACCORDION_CTX_KEY: InjectionKey<AccordionContext> = Symbol('CobhamAccordionContext');

