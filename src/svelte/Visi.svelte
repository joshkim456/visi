<!-- Shows a visi. The canvas fills its box and is clear where the figure is not. The Svelte 5 twin of the React <Visi>. -->
<script lang="ts">
  import { untrack } from "svelte";
  import { mount } from "../core/render.ts";
  import type { MountOptions, Mounted } from "../core/render.ts";
  import type { VisiProps } from "./types.ts";

  const REDUCED = "(prefers-reduced-motion: reduce)";

  let { visi, target, framing, still, class: className, style = "", label = "A figure with two glowing eyes" }: VisiProps = $props();

  let canvas: HTMLCanvasElement;
  let mounted: Mounted | null = null;
  let reduced = $state(false);

  // An element from bind:this works the same as a ref.
  const options: MountOptions = $derived({
    target: typeof Element !== "undefined" && target instanceof Element ? { current: target } : target,
    framing,
    // Reduced motion gets each state as a still.
    still: still || reduced,
  });

  $effect(() => {
    const media = window.matchMedia(REDUCED);
    reduced = media.matches;
    const change = () => (reduced = media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  });

  $effect(() => {
    let made: Mounted;
    try {
      made = mount(canvas, visi, untrack(() => options));
    } catch (error) {
      // No WebGL, or a shader that failed. The canvas stays clear.
      console.error(error);
      return;
    }
    mounted = made;
    return () => {
      made.destroy();
      mounted = null;
    };
  });

  $effect(() => {
    mounted?.update(options);
  });
</script>

<!-- Same role as the React component: the canvas is a picture for screen readers. -->
<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas
  bind:this={canvas}
  role="img"
  aria-label={label}
  class={className}
  style="display: block; width: 100%; height: 100%; touch-action: none; {style}"
></canvas>
