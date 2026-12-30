# SIDEREAL

[Explore the live site](https://carinasylvester.github.io/sidereal/)

A fictional travel company in 2186. Begin in low Earth orbit, explore five destinations and print a keepsake for the journey home.

![Sunrise over Earth on the Sidereal homepage](docs/home.jpg)

## Explore

Scroll, swipe or use the left and right arrow keys to travel. The destination index jumps to any stop. **Solar system** opens an orbit map with three zoom levels. Select a body, then drag its globe or focus the globe and use the arrow keys. The two circular buttons control magnification. Escape closes the current dialog. Mercury, Venus, Jupiter, Uranus and Neptune have interactive previews marked **Coming soon**. Only the five active trips are available for booking.

**View journey** opens the residence and itinerary. Select a phase to see its day range. **Book a journey** calculates the group fare in USD and creates a 1500 × 780 PNG boarding pass in the browser. All travel times, expeditions, prices, facilities and flight numbers are fiction. Nothing is purchased or transmitted.

| Orbital explorer | Lunar retreat |
| --- | --- |
| ![Saturn and its rings](docs/saturn.jpg) | ![Lunar retreat overlooking the mare](docs/luna.jpg) |
| **Itinerary** | **Reservations** |
| ![Lunar excursion](docs/detail.jpg) | ![Custom booking menu](docs/booking.jpg) |

<p align="center">
<img src="docs/phone.jpg" width="23%" alt="Earth on mobile">
<img src="docs/mobile-mars.jpg" width="23%" alt="Mars on mobile">
<img src="docs/mobile-europa.jpg" width="23%" alt="Europa on mobile">
<img src="docs/mobile-atlas.jpg" width="23%" alt="Touch-friendly orbital map">
</p>

## Run locally

Use Node.js 22.18+ and npm. From the folder containing package.json run

```sh
npm ci
npm run dev
```

Visit the address printed by Vite. The website runs entirely on the client. Local fonts, maps and images require no remote services, keys or environment variables.

## Architecture

| Module | Responsibility |
| --- | --- |
| `src/main.tsx` | React shell, native CSS scroll snapping, GSAP ScrollTrigger, and scene transitions |
| `src/Space.tsx` | Lazy-loaded Three.js, React Three Fiber and Drei renderer, GLSL surface lighting, atmosphere, stars and rings |
| `src/state.ts` | Mutable camera and rotation inputs shared with the animation loop |
| `src/Panel.tsx` | Native modal dialogs, SVG orbits, draggable globe, itinerary, fare calculation and Canvas 2D ticket export |
| `src/data.ts` | Destination copy, astronomy notes, base fares, experiences and residences |
| `src/style.css` | Responsive type, controls, motion preferences and still-image fallback |

### Rendering notes

The fragment shader intersects orthographic view rays with a sphere analytically. Surface normals are rotated into equirectangular texture coordinates. The light direction remains fixed as the planet rotates. The Earth shader layers day color, night lights and an independently drifting cloud map. A grazing-angle scattering approximation, a localized solar bloom and three procedurally seeded star layers complete the view. Saturn uses a tilted annulus with texture alpha and far-side occultation. Titan uses a stylized haze shader with subtle banding from the Saturn texture.

Scroll progress drives the apparent radius and position of the bodies, star-field depth and a transition into each location photograph. The destination views use camera motion over five original concept scenes. Globe lighting is artistic.

### Orbit map

The snapshot uses [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) DE441 data for 18 March 2186 at 00:00 TDB, the first departure date. The epoch stays fixed when booking. Each marker represents the barycenter of a planet system relative to the Sun. The view looks down from ecliptic north with J2000 +X to the right. Each zoom level preserves linear distances in the projected plane. Body markers are enlarged. Moon buttons link to parent systems without assigning the moons fictitious positions.

To reproduce the data, query [Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html) with targets 1–8, center 500@10, units AU-D, plane ECLIPTIC and frame ICRF. Use ELEMENTS for the osculating paths and VECTORS for the validation fixture. The paths describe instantaneous Keplerian ellipses. The moving dash identifies the selected orbit and carries no timing information. The distance label uses the full 3D radius. Run `node validate.mjs` with Node 22.18+ to compare the calculated X, Y and radius with the separate vector data.

![A liner approaches Saturn](docs/arrival.jpg)
![Venus preview](docs/venus.jpg)

Earth textures use 4096-pixel maps on desktop and 2048-pixel maps on small screens. Device pixel ratio is capped at 1.6 or 1.25 and Drei reduces resolution when frames slow. The background renderer switches to demand rendering behind dialogs and at settled destinations. R3F handles scene teardown and Drei shares texture assets across views. On devices without WebGL 2, pre-rendered backgrounds and planet stills keep navigation and reservations available. Reduced motion disables autorotation, animated paths, smooth scrolling and scene scaling.

### Pricing

The base fare per guest is multiplied by 1, 1.35 or 1.8 for Horizon, Panorama or Residence. The optional excursion adds $8,500 per person. Multiply by one to six guests. The boarding pass names the lead traveler and includes the party size.

## Test

With Google Chrome installed, start the production preview in one terminal.

```sh
npm run build
npm run preview -- --port 4189
```

In a second terminal run

```sh
SITE=http://localhost:4189 npm test
SITE=http://localhost:4189 node visual.mjs
SITE=http://localhost:4189 node preview-test.mjs
```

The preview test compares the globe before and after each zoom step on desktop and phone. The Playwright smoke test disables WebGL and enables reduced motion. It checks map, keyboard navigation, pricing and PNG download. The visual test exercises the WebGL renderer and regenerates screenshots in `docs/` at 1440 × 900, 820 × 1180 and 390 × 844. These are browser viewport tests. For device-specific GPU and touch performance, test on physical hardware.

## Deploy

GitHub Pages serves the root of the `gh-pages` branch. To update it, replace that branch’s static files with a fresh build and keep the `.nojekyll` file. For other hosts, run `npm run build` and serve the contents of `dist/` from any static HTTPS host. The build uses relative asset URLs for subdirectory deployment. For Netlify or Cloudflare Pages use the build command above, publish directory `dist` and Node 22. No redirects or application server are required. Use HTTP locally so browser modules and WebGL textures load correctly.

## Art, maps and acknowledgments

- [Solar System Scope](https://www.solarsystemscope.com/textures/) supplies the Earth day, night and cloud maps, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Saturn ring maps under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Maps were resized or converted to WebP, lit, tinted and composited in GLSL. The rendered fallback images and screenshots incorporate those adaptations.
- [USGS Astrogeology, Europa Voyager–Galileo SSI Global Mosaic 500 m](https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m) supplies the Europa basemap from NASA Voyager and Galileo imagery. The site uses the 1024-pixel preview with a cool tint.
- Background reading from NASA Science covers [the Moon](https://science.nasa.gov/moon/facts/), [Mars](https://science.nasa.gov/mars/facts/), [Europa](https://science.nasa.gov/jupiter/moons/europa/facts/), [Saturn](https://science.nasa.gov/saturn/facts/) and [Titan](https://science.nasa.gov/saturn/moons/titan/facts/).
- The five Luna, Mars, Europa, Saturn and Titan location images are original AI-generated concept art created with OpenAI image generation. They depict imagined environments and tourist infrastructure.
- Original orbital mark, interface design, and copy for Sidereal. [Lucide](https://lucide.dev/license) supplies interface icons. Manrope and IBM Plex Mono are bundled through Fontsource under the SIL Open Font License. License files are included in `public/`.
