# Nếp Giấy · A paper walk through Hanoi

**English** · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md)

![Afternoon sun on the shopfronts beside Hoàn Kiếm Lake, with Turtle Tower across the water](docs/media/hoan-kiem.jpg)

Start at the edge of Hoàn Kiếm Lake. Follow a paper street inland, turn onto Nhà Thờ and watch the cathedral’s twin bell towers rise above the shop roofs. Take your time on the way back. There is a chess game on the pavement, a flower seller round the corner and a cyclo waiting for a passenger.

**19 landmarks · Vietnamese and English in game · keyboard, mouse and touch**

**[Play in your browser](https://dankezo.github.io/nep-giay/?lang=en)** · [Download the game](https://github.com/dankezo/nep-giay/releases/latest) · [View the source notes](docs/FACT_AUDIT.md) · [Build checks](https://github.com/dankezo/nep-giay/actions/workflows/check.yml)

## Your first stamp

Pick Turtle Tower on the map. The stamp is on the lakeside promenade. Walk up to the viewpoint and press **I** to read the card and ink your passport. Pick another destination and follow the route, take a side street, or hit **C** for a cyclo ride. Your passport stays in this browser.

| Action | Keys or gesture |
| --- | --- |
| Walk | WASD, arrow keys, touch stick or tap the paving |
| Map and landmark directory | **M** and **L** |
| Read a landmark | **I**, **Enter** or tap the nearby prompt |
| Notebook and passport | **B** |
| Camera, phone and return to the lake | **V**, **C** and **H** |

<p><img src="docs/media/nha-tho.jpg" width="49%" alt="St Joseph’s Cathedral with its twin towers facing the square"> <img src="docs/media/duong-tau.jpg" width="49%" alt="Lanterns outside the cafés along Hanoi’s railway"></p>

## Run locally

Use Node.js 24, npm and a WebGL 2 browser. Production builds also use Python 3. Run the commands in the project directory and open the address Vite prints.

```sh
npm ci
npm run dev
```

`?lang=vi` and `?lang=en` select the game language. `?style=swap-test` explores the same streets as a blueprint. To publish a static copy, run `npm run build` and serve the contents of `dist/` over HTTPS. For a release ZIP, extract it and run `python -m http.server 8000` from the folder containing `index.html`, then open `http://localhost:8000`.

## Inside the paper city

![Twelve Hanoi homes, from a timber-fronted silk shop to a four-storey glazed shop](docs/media/hanoi-townhouses.jpg)

The streets draw from 27 house models. Hàng Đào pairs shopfronts with family stair doors, back courtyards and roof terraces. Around the cathedral, lower façades leave an open view of the twin towers. The façades are interpretations of Hanoi housing, with references from [the national tourism board](https://vietnam.travel/things-to-do/5-ha-noi-cafes-architecture-enthusiasts/) and [VTN Architects](https://vtnarchitects.net/bat-trang-house-pe191.html).

![Hàng Đào and the cathedral square before and after the street material update](docs/media/street-surfaces.jpg)

Look down on Hàng Đào. Fine aggregate catches the sun on the asphalt, a narrow course of drain stones runs beside the kerb, and staggered granite slabs lead into the square. Soft piano plays beneath footsteps, horns and the passport chime. On a phone, rotate for a wider view or choose **Play in portrait** on the opening screen. The four street prints are baked from [the material generator](tools/print-street-stock.py) using NumPy and Pillow.

[See the lake, shop roofs and railway before and after the lighting pass.](docs/media/lighting-study.jpg)

- **Streets.** A* routes over a pinned OpenStreetMap walking graph. Each edge keeps its measured length in metres while artists can reshape its display geometry. This gives the cathedral room for a forecourt and keeps the directions meaningful. [Map pipeline](docs/WORLD.md)
- **Rendering.** Three.js draws folded façades, inked roof tiles and paper foliage. A small painted mask along each shoreline and moving broken strokes suggest reflected light on the lakes. Landmarks unfold ahead of the surrounding street as the player approaches their footprint or entrance. [Style contract](docs/STYLE_PACK_SPEC.md)
- **Content.** Each stop has coordinates, a Vietnamese–English card, historical notes and sources. The passport is stored locally with an in-memory fallback. [Landmark data](data/facts) · [Add a landmark](prompts/ADD_LANDMARK.md)

## Check a change

```sh
npm run typecheck
npm run lint
npm test
npm run check:styles
npm run build
npm run test:e2e
```

Browser tests default to installed Chrome. For Playwright Chromium, run `npx playwright install chromium` and set `PW_CHANNEL=chromium`. Run `npm run check:facts` to check source pages online.

## Credits and collaboration

Street and water data © OpenStreetMap contributors (ODbL). The paper motion code uses Shikhar’s MIT-licensed papercraft work. Three.js and the typefaces carry their own notices. For educational collaborations or permission to reuse original artwork, open a project issue. [Credits and component licences](LICENSES.md)
