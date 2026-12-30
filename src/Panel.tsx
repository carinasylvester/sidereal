import { Choice } from "./Choice";
import { OrbitMap } from "./OrbitMap";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  X,
  Minus,
  Plus,
  Download,
  ArrowLeft,
} from "lucide-react";
import { nav } from "./state";
import { lazy, Suspense } from "react";
const Space = lazy(() => import("./Space"));
import { worlds, money } from "./data";
type Props = {
  panel: string;
  open: (v: string) => void;
  dest: number;
  select: (n: number) => void;
  go: (n: number) => void;
};
export function Panel(props: Props) {
  const { panel, open, go } = props;
  const ref = useRef<HTMLDialogElement>(null);
  const [initial, start] = useState(Math.round(nav.progress));
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      el.close();
      document.documentElement.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    ref.current!.scrollTop = 0;
    ref.current!.focus();
  }, [panel]);
  return (
    <dialog
      aria-label="Sidereal travel desk"
      ref={ref}
      onCancel={() => open("")}
      onClick={(e) => {
        if (e.target === ref.current) open("");
      }}
    >
      <div className="sheet" key={panel}>
        <button
          aria-label="Close"
          className="close circle"
          onClick={() => open("")}
        >
          <X />
        </button>
        {panel === "list" && (
          <div className="inset">
            <div className="mono eyebrow">Destination index</div>
            {worlds.map((w, i) => (
              <button key={i} className="row" onClick={() => go(i + 1)}>
                <span className="mono">0{i + 1}</span>
                <img src={"./" + i + ".webp"} alt="" />
                {w.name}
                <small className="mono">{w.days} days</small>
                <ArrowUpRight />
              </button>
            ))}
            <div className="future">
              <div className="mono">Coming soon</div>
              <div>
                {upcoming.map((i) => (
                  <button
                    key={i}
                    onClick={() => {
                      start(i);
                      open("map");
                    }}
                  >
                    <img src={"./globe" + i + ".webp"} alt="" />
                    {bodies[i]}
                  </button>
                ))}
              </div>
            </div>
            <div className="links">
              <button onClick={() => open("map")}>Solar system</button>
              <button onClick={() => open("about")}>About</button>
              <button onClick={() => open("book")}>Book a journey</button>
            </div>
          </div>
        )}
        {panel === "about" && (
          <div className="split">
            <div
              className="picture"
              style={{ backgroundImage: "url(./3.webp)" }}
            />
            <div className="inset">
              <div className="eyebrow mono">About Sidereal</div>
              <h2>Passage for the curious.</h2>
              <p>
                In 2186, the view from a window seat extends all the way to
                Saturn. We operate five small-group journeys from Earth, each
                designed around a moment worth crossing space for.
              </p>
              <p>
                Our liners leave from the equatorial terminal in low Earth
                orbit. Your fare includes the transfer from Earth, a private
                cabin, all meals, guided fieldwork and the flight home.
              </p>
              <button className="pill" onClick={() => open("list")}>
                Explore destinations <ArrowRight />
              </button>
              <p className="note">
                Sidereal is a conceptual portfolio project. Travel, facilities,
                dates and fares are fictional. No payment or data collection.
                Destination scenes are AI-generated concept art. Orbits from JPL
                Horizons. Planet maps adapted from{" "}
                <a href="https://www.solarsystemscope.com/textures/">
                  Solar System Scope
                </a>{" "}
                (
                <a href="https://creativecommons.org/licenses/by/4.0/">
                  CC BY 4.0
                </a>
                ) and{" "}
                <a href="https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m">
                  USGS Astrogeology
                </a>
                .
              </p>
            </div>
          </div>
        )}
        {panel === "map" && <Atlas {...props} initial={initial} />}
        {panel === "details" && <Details {...props} />}
        {panel === "book" && <Booking {...props} />}
      </div>
    </dialog>
  );
}
function Details({ dest, open }: Props) {
  const w = worlds[dest],
    [step, set] = useState(0);
  const transit = [2, 10, 23, 36, 39][dest];
  const ranges = [
    "1–" + transit,
    transit + 1 + "–" + (w.days - transit),
    w.days - transit + 1 + "–" + w.days,
  ];
  return (
    <div className="split">
      <div
        className="picture"
        style={{ backgroundImage: "url(./" + dest + ".webp)" }}
      />
      <div className="inset">
        <div className="eyebrow mono">{w.place}</div>
        <h2>{w.name}</h2>
        <p>{w.copy}</p>
        <div className="note">{w.fact}</div>
        <h3 className="mono">Residence</h3>
        <p>{w.stay}</p>
        <h3 className="mono">{w.days} day itinerary</h3>
        <div className="timeline">
          {["Departure", "On site", "Return"].map((s, i) => (
            <button aria-pressed={step === i} key={i} onClick={() => set(i)}>
              {s}
            </button>
          ))}
        </div>
        <p className="phase" key={step}>
          <strong>Days {ranges[step]} · </strong>
          {w.trip[step]}
        </p>
        <button className="pill" onClick={() => open("book")}>
          Book from {money(w.price)} <ArrowRight />
        </button>
      </div>
    </div>
  );
}
const bodies = [
  "Earth",
  ...worlds.map((w) => w.name),
  "Jupiter",
  "Mercury",
  "Venus",
  "Uranus",
  "Neptune",
];
const upcoming = [7, 8, 6, 9, 10];
const previews = [
  [
    "Above the Great Red Spot",
    "Watch the immense cloud bands of Jupiter slide past from the observation deck of a high-orbit liner.",
  ],
  [
    "The long sunrise",
    "Follow the edge of daylight over Mercury’s cratered plains aboard a solar-shielded observatory.",
  ],
  [
    "Above the clouds",
    "Drift through the golden light of Venus in a private aerostat suspended above the lower cloud decks.",
  ],
  [
    "A world on its side",
    "Cross the plane of Uranus’s narrow rings and watch the pale blue globe turn beneath the polar observatory.",
  ],
  [
    "The blue frontier",
    "Look down on Neptune’s restless atmosphere from the quiet of a deep-space research vessel.",
  ],
];
function Atlas({ go, initial }: Props & { initial: number }) {
  const [preview, showPreview] = useState(false),
    [level, setLevel] = useState(100);
  const [id, set] = useState(initial),
    [live, ready] = useState(false);
  useEffect(
    () => () => {
      nav.x = nav.y = 0;
      nav.zoom = 1;
    },
    [],
  );
  const pick = (i: number) => {
    set(i);
    setLevel(100);
    nav.zoom = 1;
    nav.x = nav.y = 0;
  };
  function zoom(delta: number) {
    const next = Math.max(50, Math.min(200, level + delta));
    nav.zoom = next / 100;
    setLevel(next);
  }
  const pending = id > worlds.length;
  function togglePreview() {
    pick(id);
    showPreview(!preview);
    document.querySelector("dialog")?.scrollTo(0, 0);
  }
  return (
    <div className={"atlas inset" + (preview ? " preview" : "")}>
      <div className="eyebrow mono">
        {preview ? "Destination preview" : "Solar system  /  Orbit map"}
      </div>
      <div className="grid">
        {preview ? (
          <div className="preview-text">
            <div className="mono">Coming soon</div>
            <h2>{previews[id - 6][0]}</h2>
            <p>{previews[id - 6][1]}</p>
            <button className="outline" onClick={togglePreview}>
              <ArrowLeft size={16} />
              Back to orbit map
            </button>
          </div>
        ) : (
          <OrbitMap id={id} pick={pick} />
        )}
        <div>
          <div
            className="viewer"
            role="application"
            aria-label="Globe. Drag or use arrow keys to rotate."
            tabIndex={0}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                nav.x -= e.movementX * 0.002;
                nav.y += e.movementY * 0.006;
              }
            }}
            onKeyDown={(e) => {
              if (e.key.startsWith("Arrow")) {
                e.preventDefault();
                nav.x +=
                  e.key === "ArrowLeft"
                    ? 0.04
                    : e.key === "ArrowRight"
                      ? -0.04
                      : 0;
                nav.y +=
                  e.key === "ArrowUp" ? -0.1 : e.key === "ArrowDown" ? 0.1 : 0;
              }
            }}
          >
            {!live && (
              <img
                style={{ transform: "scale(" + level / 100 + ")" }}
                src={"./globe" + id + ".webp"}
                alt=""
              />
            )}
            <Suspense fallback={null}>
              <Space atlas id={id} ready={() => ready(true)} />
            </Suspense>
          </div>
          <div className="zoom">
            {
              <button
                className="circle"
                aria-label="Zoom out"
                disabled={level === 50}
                onClick={() => zoom(-25)}
              >
                <Minus />
              </button>
            }
            <h2>{bodies[id]}</h2>
            {
              <button
                className="circle"
                aria-label="Zoom in"
                disabled={level === 200}
                onClick={() => zoom(25)}
              >
                <Plus />
              </button>
            }
          </div>
          <p>
            <output aria-label="Magnification">{level}%</output> ·{" "}
            {live ? "Drag to rotate · " : ""}
            {id > 6
              ? [
                  "First planet",
                  "Second planet",
                  "Seventh planet",
                  "Eighth planet",
                ][id - 7]
              : id === 6
                ? "Largest planet in the solar system"
                : id
                  ? worlds[id - 1].place
                  : "Point of origin"}
          </p>
          {!preview && (
            <button
              className="outline visit"
              onClick={() => (pending ? togglePreview() : go(id))}
            >
              {id ? "Visit " + bodies[id] : "Return to Earth"}
              {pending && <small>Coming soon</small>} <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
const cabins = ["Horizon", "Panorama", "Residence"],
  dates = ["18 Mar 2186", "24 Jun 2186", "09 Oct 2186", "12 Jan 2187"];
function Booking({ dest, select }: Props) {
  const [date, D] = useState(dates[0]),
    [num, N] = useState(1),
    [type, T] = useState(0),
    [extra, E] = useState(false),
    [name, A] = useState(""),
    [done, B] = useState(false);
  const w = worlds[dest],
    total =
      (Math.round(w.price * [1, 1.35, 1.8][type]) + (extra ? 8500 : 0)) * num;
  const code = "SD " + (210 + dest * 17 + dates.indexOf(date));
  function download() {
    const c = document.createElement("canvas");
    c.width = 1500;
    c.height = 780;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#edece5";
    ctx.fillRect(0, 0, 1500, 780);
    ctx.fillStyle = "#090e15";
    ctx.fillRect(0, 0, 1500, 172);
    ctx.fillStyle = "#ff743d";
    ctx.fillRect(0, 168, 1500, 8);
    function txt(
      s: string,
      x: number,
      y: number,
      size: number,
      color = "#0c1017",
      width = 1300,
    ) {
      ctx.fillStyle = color;
      ctx.font =
        size +
        "px " +
        (size < 30 ? "monospace" : '"Manrope Variable", sans-serif');
      ctx.fillText(s, x, y, width);
    }
    txt("S I D E R E A L", 72, 104, 44, "white");
    txt("BOARDING PASS   /   " + code, 1010, 98, 24, "white");
    txt("Earth   →   " + w.name, 70, 328, 108);
    [
      ["LEAD TRAVELER", name.trim()],
      ["DEPARTURE", date],
      ["CABIN", cabins[type]],
      ["GUESTS", String(num)],
      ["JOURNEY", w.days + " days"],
      ["FARE · USD", money(total)],
    ].forEach(([k, v], i) => {
      const x = [76, 688, 1120][i % 3],
        y = 416 + Math.floor(i / 3) * 133;
      txt(k, x, y, 23, "#60636a");
      txt(v, x, y + 57, 39, undefined, i % 3 ? 293 : 570);
    });
    txt(extra ? w.extra : "Standard itinerary", 76, 700, 24);
    txt("CONCEPT ONLY   /   NOT VALID FOR TRAVEL", 76, 746, 19);
    for (let i = 0; i < 94; i++)
      ctx.fillRect(963 + i * 5, 665, 1 + (((i * 37 + num + dest) % 7) % 4), 79);
    const a = document.createElement("a");
    a.download = "Sidereal-" + w.name + ".png";
    a.href = c.toDataURL();
    a.click();
  }
  return (
    <div className="split">
      <div
        className="picture"
        style={{ backgroundImage: "url(./" + dest + ".webp)" }}
      />
      <div className="inset">
        <div className="mono eyebrow">
          Sidereal &nbsp; / &nbsp; {done ? code : "Reservations"}
        </div>
        {done ? (
          <>
            <h2>Boarding pass</h2>
            <div className="pass">
              <h2>Earth → {w.name}</h2>
              <p>
                {name} · {num} {num === 1 ? "traveler" : "travelers"}
              </p>
              <p>
                {date} · {cabins[type]} · {w.days} days
              </p>
              {extra && <p>{w.extra}</p>}
              <strong>{money(total)} USD</strong>
            </div>
            <button className="pill" onClick={download}>
              Download pass <Download size={18} />
            </button>
            <button className="edit" onClick={() => B(false)}>
              <ArrowLeft size={16} /> Edit journey
            </button>
          </>
        ) : (
          <>
            <h2>Book a journey</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                B(true);
                e.currentTarget.closest("dialog")!.scrollTop = 0;
              }}
            >
              <Choice
                label="Destination"
                value={dest}
                options={worlds.map((v) => v.name + " · " + v.days + " days")}
                change={(i) => {
                  select(i);
                  E(false);
                }}
              />
              <Choice
                label="Departure"
                value={dates.indexOf(date)}
                options={dates}
                change={(i) => D(dates[i])}
              />
              <Choice
                label="Travelers"
                value={num - 1}
                options={["1", "2", "3", "4", "5", "6"]}
                change={(i) => N(i + 1)}
              />
              <Choice
                label="Cabin"
                value={type}
                options={cabins.map((v, i) => v + ["", " +35%", " +80%"][i])}
                change={T}
              />
              <label className="wide">
                Lead traveler
                <input
                  required
                  pattern=".*\S.*"
                  maxLength={36}
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => A(e.target.value)}
                />
              </label>
              <label className="wide extra">
                <input
                  type="checkbox"
                  checked={extra}
                  onChange={(e) => E(e.target.checked)}
                />
                {w.extra} (+$8,500 per guest)
              </label>
              <div className="wide total" aria-live="polite">
                Total · USD <strong>{money(total)}</strong>
              </div>
              <button className="wide pill">
                Issue boarding pass <ArrowRight size={18} />
              </button>
            </form>
          </>
        )}
        <div className="note legal">
          Simulated journey only. No payment or personal data is sent.
        </div>
      </div>
    </div>
  );
}
