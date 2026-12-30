import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ChevronDown,
  Menu,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { nav, motion } from "./state";
const Space = React.lazy(() => import("./Space"));
import { worlds, money } from "./data";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { Panel } from "./Panel";
gsap.registerPlugin(ScrollTrigger);
function App() {
  const [idle, pause] = useState(false);
  const [idx, set] = useState(0),
    [panel, open] = useState(""),
    [ready, show] = useState(false),
    [dest, select] = useState(0);
  function go(i: number) {
    open("");
    window.scrollTo({
      top:
        ((i + 6) % 6) *
        document.querySelector(".stop")!.getBoundingClientRect().height,
      behavior: motion ? "smooth" : "instant",
    });
  }
  useEffect(() => {
    const flight = { position: 0 };
    function draw() {
      const p = (nav.progress = flight.position);
      pause(p >= 1 && Math.abs(p - Math.round(p)) < 0.001);
      set(Math.round(p));

      document.querySelectorAll<HTMLElement>(".scene").forEach((el, i) => {
        const d = p - i;
        el.style.opacity = String(
          Math.max(0, 1 - Math.abs(d) * (motion ? 1.72 : 1)),
        );
        el.style.setProperty("--scale", String(motion ? 1.07 + d * 0.12 : 1));
      });
    }
    const track = gsap.to(flight, {
      position: 5,
      ease: "none",
      onUpdate: draw,
      scrollTrigger: { start: 0, end: "max", scrub: motion ? 0.42 : true },
    });
    draw();
    return () => {
      track.scrollTrigger?.kill();
      track.kill();
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!panel && ["ArrowRight", "ArrowLeft"].includes(e.key))
        go(idx + (e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [idx, panel]);
  function launch(p: string) {
    select(Math.max(0, idx - 1));
    open(p);
  }
  return (
    <>
      <div className="stage">
        <div className={"space " + (ready ? "ready" : "")}>
          <React.Suspense fallback={null}>
            <Space paused={idle || !!panel} ready={() => show(true)} />
          </React.Suspense>
        </div>
        {["Earth", ...worlds.map((w) => w.name)].map((name, i) => {
          const w = worlds[i - 1];
          return (
            <section
              key={name}
              className={"scene " + (i ? "away" : "home")}
              inert={i !== idx}
              style={{ pointerEvents: i === idx ? "auto" : "none" }}
            >
              {i > 0 && (
                <div
                  className={i === 4 ? "photo saturn-scene" : "photo"}
                  style={{ backgroundImage: "url(./" + (i - 1) + ".webp)" }}
                />
              )}
              <div className="copy">
                <div className="eyebrow mono">
                  {i ? w.place : "Interplanetary travel"}
                </div>
                <h1>
                  {i ? (
                    name
                  ) : (
                    <>
                      Earth was
                      <br />
                      just the
                      <br />
                      beginning<span>.</span>
                    </>
                  )}
                </h1>
                {i > 0 && (
                  <>
                    <h2>{w.title}</h2>
                    <p>
                      {w.days} days &nbsp; / &nbsp; From {money(w.price)}
                    </p>
                  </>
                )}
                <button
                  className="pill"
                  onClick={() => (i ? launch("details") : go(1))}
                >
                  {i ? "View journey" : "Explore destinations"}{" "}
                  <ArrowRight size={19} />
                </button>
              </div>
              {!i && (
                <button className="pin" onClick={() => launch("map")}>
                  <b />
                  <em />
                  <div className="mono">
                    Earth<small>Point of origin</small>
                  </div>
                </button>
              )}
            </section>
          );
        })}
        <header>
          <button className="brand" onClick={() => go(0)}>
            <img src="./mark.svg" alt="" />
            SIDEREAL
          </button>
          <nav>
            <button onClick={() => launch("list")}>
              Destinations <ChevronDown size={14} />
            </button>
            <button onClick={() => launch("map")}>Solar system</button>
            <button onClick={() => launch("about")}>About</button>
          </nav>
          <button className="outline" onClick={() => launch("book")}>
            Book a journey <ArrowUpRight size={17} />
          </button>
          <button
            className="hamb"
            aria-label="Menu"
            onClick={() => launch("list")}
          >
            <Menu />
          </button>
        </header>
        <footer>
          <button className="scroll mono" onClick={() => go(idx + 1)}>
            <ArrowDown size={16} />
            {idx === 5 ? "Back to Earth" : "Scroll to explore"}
          </button>
          <div className="steps">
            <span className="mono">0{idx + 1}</span>
            <div className="line">
              <i style={{ width: ((idx + 1) / 6) * 100 + "%" }} />
            </div>
            <span className="mono muted">06</span>
            <button aria-label="Previous" onClick={() => go(idx - 1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next" onClick={() => go(idx + 1)}>
              <ArrowRight />
            </button>
          </div>
        </footer>
      </div>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="stop" />
      ))}
      {panel && <Panel {...{ panel, open, dest, select, go }} />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
