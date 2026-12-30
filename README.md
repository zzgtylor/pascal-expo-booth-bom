# Overseas expo booth 3D configurator and live BOM quoter

Live interactive WebGL application: [https://zzgtylor.github.io/pascal-expo-booth-bom/](https://zzgtylor.github.io/pascal-expo-booth-bom/) | [English UI (?lang=en)](https://zzgtylor.github.io/pascal-expo-booth-bom/?lang=en) | [Pascal Max Native 3D Cloud Viewer](https://editor.pascal.app/s/pvg_Qk5WAiGFgoNPri128ntZ0dyPahV55X_27ZY4TQQffWs)

This web application configures international trade-show exhibition stands in 3D, computes deterministic geometric bills of materials, and prints A4 turnkey proposal sheets in under ten minutes.

![Intersolar Munich 54 sqm peninsula stand reference](public/renders/booth-6x9-intersolar.jpg)

## Turnkey supplier contact

Reach the global stand build and AV rental desk directly through the channels below:

- X profile at [@ZzgTylor](https://x.com/ZzgTylor)
- Email desk at [fiee973939@gmail.com](mailto:fiee973939@gmail.com)
- Phone and WhatsApp at [+1 (448) 442-6128](https://wa.me/14484426128)

## Pascal MCP scene templates

Four collision-checked booth templates sit in `public/data/` and originate from 90 `@pascal-app/cli` MCP tool calls recorded in `public/data/booth-mcp-manifest.json`:

| Template file | Footprint | Area | Open sides | Default P2.5 LED | Node count |
| --- | --- | --- | --- | --- | --- |
| `public/data/booth-3x3.json` | 3m x 3m | 9 sqm | 1 | 1 wall, 2.0m x 1.5m | 13 |
| `public/data/booth-6x6.json` | 6m x 6m | 36 sqm | 2 | 1 wall, 3.5m x 2.5m | 16 |
| `public/data/booth-6x9.json` | 9m x 6m | 54 sqm | 3 | 1 wall, 4.5m x 2.5m | 18 |
| `public/data/booth-9x12.json` | 12m x 9m | 108 sqm | 4 | 2 walls, 5.5m x 3.0m | 22 |

`src/domain/pascalBoothParser.ts` reads each Pascal scene graph and evaluates parametric shapes live as you adjust brand colors, floor finishes, truss height, LED wall dimensions, reception counters, product pedestals, and negotiation tables.

## Geometric BOM and venue tariff math

`src/domain/bomCalculator.ts` derives quantities from stand geometry without hidden heuristics:

- Overhead `300x300mm` 6082-T6 box truss length equals `2 * (spanW + spanD) + 4 * trussHeightM`, plus one longitudinal center spine on the `9x12` island template.
- Track spotlight count equals `Math.ceil(perimeter / 1.4)` for `30W` 4000K COB LED fixtures.
- Raised `100mm` cable-channel platform area equals `widthM * depthM`, paired with `2 * (widthM + depthM)` linear meters of LED edge-lit aluminum ramp trim.
- Direct-view P2.5 LED cabinet count equals `Math.round(ledWidthM / 0.5) * Math.round(ledHeightM / 0.5) * wallCount`. Each `500x500mm` cabinet adds `200 x 200` pixels and `0.16 kW` of peak electrical draw.
- Total peak load selects `16A Single-Phase` up to `3.2 kW`, `32A 3-Phase CEE` up to `16.5 kW`, and `63A 3-Phase CEE` above `16.5 kW`.
- Regional rate tables price hardware, local installation labor, rigging inspection points, and drayage per cubic meter in `EUR` for Intersolar Munich and Hannover Messe or `USD` for CES Las Vegas.

## Offline ISO 18004 QR code and A4 PDF proposal

`src/domain/qrSvgGenerator.ts` implements Reed-Solomon GF(256) error correction at Level L across QR Versions 1 through 10 with zero network calls and zero third-party QR dependencies. Every slider movement updates the URL query string and regenerates the inline SVG QR matrix in real time.

Click **Preview A4 Proposal Sheet** or **Print / Save A4 PDF** in the top bar to format a single-page A4 white-paper proposal via `@media print` rules in `src/index.css` and `src/components/ProposalPrintSheet.tsx`.

## Run and verify locally

Run the commands below from the project root:

```bash
	npm install
	npm test
	npm run build
	npm run dev
```

Append `?lang=en` to start the interface in English. Omit `?lang=en` to start in Simplified Chinese.

## License

Released under the MIT License in `LICENSE`.
