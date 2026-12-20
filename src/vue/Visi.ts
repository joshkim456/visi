// Shows a visi. The canvas fills its box and is clear where the figure is not. The Vue 3 twin of the React <Visi>.
// Written as a render function so it builds with tsc and needs no .vue compiler. `class` and `style` fall through to the canvas.
import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from "vue";
import { mount, type MountOptions, type Mounted } from "../core/render.ts";
import type { VisiStore } from "../core/state.ts";
import type { Vec } from "../core/types.ts";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** A fixed turn (−1 to 1), an element (from a template ref) or a ref-like object holding one. */
export type VisiTarget = Vec | Element | { readonly current: Element | null } | null;

export const Visi = defineComponent({
  name: "Visi",
  props: {
    /** The visi to render. */
    visi: { type: Object as PropType<VisiStore>, required: true },
    /** Clear with null or leave out to use the pointer setting. */
    target: { type: null as unknown as PropType<VisiTarget>, default: null },
    /** "bust" (default) or "face" for a close crop. */
    framing: { type: String as PropType<"bust" | "face">, default: undefined },
    /** Renders still frames: no animation, blinking or pointer following. */
    still: { type: Boolean, default: false },
    /** What a screen reader says the canvas is. */
    label: { type: String, default: "A figure with two glowing eyes" },
  },
  setup(props) {
    const canvas = ref<HTMLCanvasElement | null>(null);
    const reduced = ref(false);
    let mounted: Mounted | null = null;
    let media: MediaQueryList | null = null;
    const change = () => (reduced.value = media?.matches ?? false);

    const options = (): MountOptions => ({
      // An element from a template ref works the same as a ref.
      target: typeof Element !== "undefined" && props.target instanceof Element ? { current: props.target } : (props.target as MountOptions["target"]),
      framing: props.framing,
      // Reduced motion gets each state as a still.
      still: props.still || reduced.value,
    });

    const attach = () => {
      if (!canvas.value) return;
      try {
        mounted = mount(canvas.value, props.visi, options());
      } catch (error) {
        // No WebGL, or a shader that failed. The canvas stays clear.
        console.error(error);
      }
    };
    const detach = () => {
      mounted?.destroy();
      mounted = null;
    };

    onMounted(() => {
      media = window.matchMedia(REDUCED);
      reduced.value = media.matches;
      media.addEventListener("change", change);
      attach();
    });
    onBeforeUnmount(() => {
      media?.removeEventListener("change", change);
      detach();
    });
    watch(
      () => props.visi,
      () => {
        detach();
        attach();
      },
    );
    watch(options, (next) => mounted?.update(next));

    return () =>
      h("canvas", {
        ref: canvas,
        role: "img",
        "aria-label": props.label,
        style: { display: "block", width: "100%", height: "100%", touchAction: "none" },
      });
  },
});
