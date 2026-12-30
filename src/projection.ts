import planets from "./orbits.json" with { type: "json" };
const radians = Math.PI / 180;
// Heliocentric osculating elements, JPL Horizons DE441, 2186-03-18 00:00 TDB.
// Project from ecliptic north, with the J2000 equinox to the right.
function plot(p: (typeof planets)[number], angle: number) {
  const r = (p.a * (1 - p.e * p.e)) / (1 + p.e * Math.cos(angle * radians));
  const u = (angle + p.peri) * radians,
    o = p.node * radians;
  const x = r * Math.cos(u),
    y = r * Math.sin(u) * Math.cos(p.i * radians);
  return {
    x: x * Math.cos(o) - y * Math.sin(o),
    y: x * Math.sin(o) + y * Math.cos(o),
    r,
  };
}
export const tracks = planets.map((p) =>
  Array.from({ length: 361 }, (_, f) => plot(p, f)),
);
export const points = planets.map((p) => plot(p, p.trueAnomaly));
