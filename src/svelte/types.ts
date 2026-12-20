import type { VisiStore } from "../core/state.ts";
import type { Vec } from "../core/types.ts";

/** The props of the Svelte <Visi>. */
export type VisiProps = {
  /** The visi to render. */
  visi: VisiStore;
  /** A fixed turn (−1 to 1), an element (from bind:this) or a ref to one. Clear with null or leave out to use the pointer setting. */
  target?: Vec | Element | { readonly current: Element | null } | null;
  /** "bust" (default) or "face" for a close crop. */
  framing?: "bust" | "face";
  /** Renders still frames: no animation, blinking or pointer following. */
  still?: boolean;
  class?: string;
  /** Extra CSS for the canvas. */
  style?: string;
  /** What a screen reader says the canvas is. */
  label?: string;
};
