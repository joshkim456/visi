// Everything a Vue app can import from "visi-react/vue".
import { shallowRef, toValue, watchEffect, type MaybeRefOrGetter, type Ref } from "vue";
import type { VisiState, VisiStore } from "../core/state.ts";

export { Visi, type VisiTarget } from "./Visi.ts";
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

/** A visi's state as a ref, kept up to date. Takes a visi, a ref to one or a getter, and follows it if it changes. */
export function useVisi(visi: MaybeRefOrGetter<VisiStore>): Readonly<Ref<VisiState>> {
  const state = shallowRef(toValue(visi).state);
  watchEffect((onCleanup) => {
    const store = toValue(visi);
    state.value = store.state;
    onCleanup(store.subscribe(() => (state.value = store.state)));
  });
  return state;
}
