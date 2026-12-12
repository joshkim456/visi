// Runs a change of feeling in Node and prints how it is eased: how far each kind of number has got at a few moments,
// how far the shapes run past, and that everything arrives.
// Usage: node scripts/feel-test.mjs
const dir = new URL("../src/core/", import.meta.url);
const { FEELINGS, copyFeeling, feelEased, EASED } = await import(new URL("feelings.ts", dir));
const feelingFor = (name) => FEELINGS[name];

let failed = 0;
const check = (what, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail === "" ? "" : `: ${detail}`}`);
};
const share = (value) => `${Math.round(100 * value)}%`;

/** Eases from one feeling to another at 60 frames a second and records, each frame, the share of the way one number of each kind has gone. */
function run(from, to, over, seconds = 3) {
  const now = copyFeeling(feelingFor(from));
  const start = copyFeeling(now);
  const end = feelingFor(to);
  const gone = (key) => (now[key] - start[key]) / (end[key] - start[key]);
  // The colour that has furthest to go.
  let far = 0;
  end.ramp.forEach((value, index) => {
    if (Math.abs(value - start.ramp[index]) > Math.abs(end.ramp[far] - start.ramp[far])) far = index;
  });
  const frames = [];
  for (let i = 1; i <= seconds * 60; i++) {
    feelEased(now, end, 1 / 60, over);
    frames.push({ t: i / 60, eyes: gone("eyeTall"), shape: gone("headWide"), wave: gone("furPace"), colour: (now.ramp[far] - start.ramp[far]) / (end.ramp[far] - start.ramp[far]) });
  }
  return { frames, now, end };
}

{
  const over = 0.7;
  const { frames, now, end } = run("neutral", "angry", over);
  const at = (t) => frames[Math.round(t * 60) - 1];
  const reach = (key, part) => frames.find((frame) => frame[key] >= part).t;
  for (const t of [0.1, 0.25, 0.5, 0.7, 1]) console.log(`     ${t} s: eyes ${share(at(t).eyes)}, shapes ${share(at(t).shape)}, waves ${share(at(t).wave)}, colours ${share(at(t).colour)}`);
  const kinds = ["eyes", "shape", "wave", "colour"];
  const fastest = Object.fromEntries(kinds.map((key) => [key, Math.max(...frames.map((frame, index) => frame[key] - (index ? frames[index - 1][key] : 0)))]));
  check("slow in: no kind of number covers more than a quarter of its fastest frame's distance in its first frame", kinds.every((key) => frames[0][key] < 0.25 * fastest[key]), kinds.map((key) => `${key} ${share(frames[0][key] / fastest[key])}`).join(", "));
  check("the eyes lead and the colours come last: each is half way there before the next", reach("eyes", 0.5) < reach("shape", 0.5) && reach("shape", 0.5) < reach("wave", 0.5) && reach("wave", 0.5) < reach("colour", 0.5), `${kinds.map((key) => `${key} ${Math.round(1000 * reach(key, 0.5))} ms`).join(", ")}`);
  check("the waves are within a twentieth of their place at the seconds asked for", Math.abs(at(over).wave - 0.95) < 0.02, share(at(over).wave));
  const past = Math.max(...frames.map((frame) => frame.shape)) - 1;
  check("the shapes run past by under a tenth, and nothing else runs past", past > 0 && past < 0.1 && ["eyes", "wave", "colour"].every((key) => Math.max(...frames.map((frame) => frame[key])) <= 1.002), share(past));
  const off = Math.max(...Object.keys(end).filter((key) => typeof end[key] === "number").map((key) => Math.abs(now[key] - end[key])), ...end.ramp.map((value, index) => Math.abs(now.ramp[index] - value)));
  check("three seconds on every number and colour is at the new feeling's to a thousandth", off < 1e-3, off.toExponential(1));
  console.log(`     the eyes go ${EASED.eyes} times as fast as the rest, the shapes ${EASED.shapes} and the colours ${EASED.colours}`);
  check("a change takes 0.7 seconds when the call does not say, and a call may ask for 0.2 to 2", EASED.over === 0.7 && EASED.least === 0.2 && EASED.most === 2);
}
{
  // A second change part of the way through the first is taken from where each number is.
  const now = copyFeeling(feelingFor("neutral"));
  let before = now.headWide;
  let most = 0;
  let turn = 0;
  for (let i = 0; i < 90; i++) {
    feelEased(now, feelingFor(i < 15 ? "delighted" : "deflated"), 1 / 60, 0.7);
    const moved = Math.abs(now.headWide - before);
    if (i === 15) turn = moved;
    else most = Math.max(most, moved);
    before = now.headWide;
  }
  check("a new feeling a quarter of a second into a change makes no jump on that frame", turn <= most, `${turn.toExponential(2)} against ${most.toExponential(2)} at most on other frames`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
