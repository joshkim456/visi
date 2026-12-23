// Reads a custom head as an app gives it. A wrong kind of value throws and the error names the option.
// A number past either end of its range is brought back to it. No React, no DOM.
import { shown } from "../colours.ts";
import { HEAD_NAMES, HEAD_RANGE, heightMost, type CustomHead, type HeadName } from "./heads.ts";

/** Makes the error for a problem. It says where the value was given. */
type Wrong = (problem: string) => Error;

/** A custom head as it is asked for. A number left out leaves that part of the designed head as it is. */
export type HeadOptions = {
  /** The designed head it starts from. */
  from: HeadName;
  /** Its width and height, as multiples of the designed head's. Each is 0.7 to 1.4. Tall heads stop below 1.4 in height. */
  width?: number;
  height?: number;
  /** How round its outline is: 0 squared off, 0.5 the designed head's own curve, 1 an oval. */
  roundness?: number;
};

/** The object `given` with only the parts in `parts`. `name` is the option it was given for. */
function partsOf(given: unknown, name: string, parts: readonly string[], wrong: Wrong): Record<string, unknown> {
  if (given === null || typeof given !== "object" || Array.isArray(given)) throw wrong(`${name} is ${shown(given)}. It must be an object with any of ${parts.join(", ")}`);
  for (const part of Object.keys(given)) if (!parts.includes(part)) throw wrong(`${name} has no part named "${part}". Its parts are ${parts.join(", ")}`);
  return given as Record<string, unknown>;
}

/** A number kept between `least` and `most`, or `rest` when it is left out. */
export function numberIn(value: unknown, name: string, [least, most]: readonly [number, number], rest: number, wrong: Wrong): number {
  if (value === undefined) return rest;
  if (!(typeof value === "number" && Number.isFinite(value))) throw wrong(`${name} is ${shown(value)}. It must be a number`);
  return Math.min(most, Math.max(least, value));
}

export function customHead(given: unknown, wrong: Wrong): CustomHead {
  const { from, width, height, roundness } = partsOf(given, "head", ["from", "width", "height", "roundness"], wrong);
  if (!(HEAD_NAMES as readonly unknown[]).includes(from)) throw wrong(`head.from is ${shown(from)}. It must be one of ${HEAD_NAMES.join(", ")}`);
  const design = from as HeadName;
  return {
    from: design,
    width: numberIn(width, "head.width", HEAD_RANGE.width, 1, wrong),
    height: numberIn(height, "head.height", [HEAD_RANGE.height[0], heightMost(design)], 1, wrong),
    roundness: numberIn(roundness, "head.roundness", HEAD_RANGE.roundness, 0.5, wrong),
  };
}
