import assert from "node:assert/strict";
import { points } from "./src/projection.ts";
import reference from "./horizons-check.json" with { type: "json" };
for (const [i, { x, y, r }] of points.entries()) {
  const [X, Y, R] = reference[i];
  const delta = Math.max(Math.abs(x - X), Math.abs(y - Y), Math.abs(r - R));
  console.log(i + 1, delta);
  assert(delta < 1e-9);
}
