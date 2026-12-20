// Everything a Svelte app can import from "visi-react/svelte".
import type { VisiState, VisiStore } from "../core/state.ts";

export { default as Visi } from "./Visi.svelte";
export type { VisiProps } from "./types.ts";
export { createVisi, type AccentSettings, type Form, type Preset, type VisiOptions, type VisiState, type VisiStore } from "../core/state.ts";
export { expressTool, type ExpressTool } from "../core/express.ts";
export { ACCENT_NAMES, type AccentName } from "../core/accents.ts";
export { ACTIVITY_NAMES, type Activity } from "../core/activities.ts";
export { FEELING_NAMES, type FeelingName } from "../core/feelings.ts";
export { FIGURE_NAMES, type FigureName } from "../core/parts/figure.ts";
export { HEAD_NAMES, type HeadName } from "../core/parts/heads.ts";
export { BODY_NAMES, type BodyName } from "../core/parts/bodies.ts";
export type { Colours } from "../core/colours.ts";
export type { Pad, Vec } from "../core/types.ts";

/** A visi's state as a Svelte store: `const state = useVisi(visi)`, then read `$state` in markup. */
export function useVisi(visi: VisiStore): { subscribe: (run: (state: VisiState) => void) => () => void } {
  return {
    subscribe(run) {
      run(visi.state);
      return visi.subscribe(() => run(visi.state));
    },
  };
}
