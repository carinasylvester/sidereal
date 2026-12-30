import { tracks, points } from "./projection";
import planets from "./orbits.json";
import { useState } from "react";
const indices = [7, 8, 0, 2, 6, 4, 9, 10];
const parent = [2, 2, 3, 4, 5, 5, 4, 0, 1, 6, 7];
const moons = [
  ["Luna", "Earth", 1],
  ["Europa", "Jupiter", 3],
  ["Titan", "Saturn", 5],
] as const;
const level = (n: number) => (n < 4 ? 0 : n < 6 ? 1 : 2);
export function OrbitMap({
  id,
  pick,
}: {
  id: number;
  pick: (i: number) => void;
}) {
  const selected = parent[id];
  const [range, setRange] = useState(level(selected));
  const unit = 200 / [1.84, 10.6, 32][range];
  const choose = (i: number) => {
    setRange(level(parent[i]));
    pick(i);
  };
  return (
    <div className="plot">
      <div className="ranges">
        {["Inner planets", "Gas giants", "Full system"].map((v, i) => (
          <button
            key={v}
            aria-pressed={range === i}
            onClick={() => {
              setRange(i);
              pick([0, 6, 9][i]);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="orbits">
        <svg
          viewBox="0 0 560 440"
          fill="none"
          aria-label="Heliocentric orbits projected onto the J2000 ecliptic"
        >
          <g transform={`translate(280 220) scale(${unit} ${-unit})`}>
            {tracks.map(
              (track, i) =>
                level(i) <= range && (
                  <polyline
                    key={i}
                    points={track.map((p) => p.x + "," + p.y).join(" ")}
                    vectorEffect="non-scaling-stroke"
                    className={i === selected ? "selected-track" : ""}
                    stroke={i === selected ? "#ff965ea8" : "#c8d9ee47"}
                  />
                ),
            )}
            {points.map(
              ({ x, y }, i) =>
                level(i) <= range && (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={
                      (i === selected ? 7 : level(i) < range && i < 4 ? 2 : 5) /
                      unit
                    }
                    fill={i === selected ? "#ff793e" : "#eddac4"}
                  />
                ),
            )}
            <circle cx="0" cy="0" r={7 / unit} fill="#ffbd60" className="sun" />
          </g>
        </svg>
        {planets.map(
          ({ name }, i) =>
            (level(i) === range || (range === 2 && i >= 4)) && (
              <button
                key={i}
                aria-pressed={selected === i}
                style={{
                  left: (280 + points[i].x * unit) / 5.6 + "%",
                  top: (220 - points[i].y * unit) / 4.4 + "%",
                }}
                onClick={() => choose(indices[i])}
              >
                <span>{name}</span>
                {indices[i] > 5 && (
                  <small className="soon-tip">Coming soon</small>
                )}
              </button>
            ),
        )}
      </div>
      <div className="epoch mono">18 Mar 2186 · 00:00 TDB</div>
      <div className="readout">
        {planets[selected].name} system · {points[selected].r.toFixed(3)} AU
        from Sun
      </div>
      <div className="satellites">
        {moons.map(([name, host, i]) => (
          <button key={i} aria-pressed={id === i} onClick={() => choose(i)}>
            {name}
            <small>Orbits {host}</small>
          </button>
        ))}
      </div>
      <div className="caption">
        JPL Horizons · Ecliptic view · Markers enlarged
      </div>
    </div>
  );
}
