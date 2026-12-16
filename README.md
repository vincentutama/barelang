# Barelang Rig Designer

Phone-first web app for offshore anglers fishing the Barelang waters south of Batam: design a rig, see how far the
line leans in the current, check that rod, reel, line and leader work together, and share the result. Installs as an
offline PWA. No backend.

## Requirements

Node.js ≥ 22.12 (CI uses Node 24) and npm.

## Commands

```sh
npm ci               # install exact dev dependencies (there are no runtime dependencies)
npm run dev          # dev server (no service worker in dev)
npm test -- --run    # unit tests: physics, checks, state/share link, diagrams
npm run build        # type-check + production build into dist/ (incl. manifest + service worker)
npm run preview      # serve dist/ at http://localhost:4173/barelang-rig-designer/
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project to its `main` branch.
2. The Vite `base` comes from the `BASE` environment variable. The workflow sets it to `/<repo-name>/` automatically;
   the local default is `/barelang-rig-designer/`. To build locally for another repo name:
   - PowerShell: `$env:BASE='/my-repo/'; npm run build`
   - Git Bash: `MSYS_NO_PATHCONV=1 BASE=/my-repo/ npm run build` (stops Git Bash rewriting `/my-repo/` into a Windows path)
3. In the repository: **Settings › Pages › Build and deployment › Source: "GitHub Actions"**.
4. Push to `main`. `.github/workflows/deploy.yml` runs the tests, builds and deploys.
5. The site is at `https://<user>.github.io/<repo-name>/`.

## Icons

`public/icon.svg` (any) and `public/maskable.svg` (art inside the maskable safe zone) are the sources. The PNGs are
committed; to re-render them with headless Chrome run `sh scripts/make-icons.sh` from the repo root (Git Bash).

## Troubleshooting

- **Windows, "Cannot read properties of undefined (reading 'config')" in tests:** a lower-case drive letter in the
  working directory (`d:\…`) makes Vitest load its runner twice. `npm test` goes through `scripts/vitest.mjs`, which
  re-launches Vitest from the upper-case path. Always run tests via `npm test -- --run`.
- Never run two Vitest processes at the same time in the same checkout.
- After `npm install` on Windows, check the lockfile still lists the Linux bindings CI needs:
  `grep -c "linux-x64-gnu" package-lock.json` must be > 0.

## Measured (2026-12-16, local preview build)

- 844 unit tests (14 files) pass.
- Lighthouse 13.6.0 mobile, median of 3 runs (Performance / Accessibility): `#designer` 94 / 100, `#tackle` 98 / 100,
  `#fish` 97 / 100, `#guide` 100 / 100; CLS 0. Measured on a local preview (CPU load 4–16 %); scores on GitHub Pages
  will differ with network and machine.
- Render time per drag frame (median of 3 runs at 4× CPU throttle): 5.9–7.3 ms on average; p95 per run 10–21 ms.

## Assumptions

- **Angle limits use whole degrees** (D1): a lean is within the limit when `Math.round(angle) ≤ limit`. This makes
  120 g of lead in 20 m at 0.6 m/s on PE 1.5 (25.09°) count as "within 25°", as the spec's reference values require.
- **Weak link default is 15 lb** (the spec said 20 lb). On the kerapu preset (PE 2 ≈ 30 lb braid) a 20 lb weak link is
  not below 0.6 × 30 = 18 lb, so it could not be relied on to break first.
- **If the weight can't hold bottom** (the model gives sin θ ≥ 1) no angle is shown, only "won't hold" (D2).
- **Only the main line's diameter feeds the drag** (D3); the leader is short and ignored.
- **Float rig has no lean physics** (D4): the bait hangs under a drifting float.
- **The paternoster has a wire option** too (D5), for tenggiri and alu-alu. Picking a toothy species never turns the
  wire on by itself: the designer offers an "Add wire trace" button (one undo step).
- **The talang preset is kept literal** (80 g on PE 2 in 20 m, moderate current → ~47°, shown red); the designer notes
  when the recommended weight is outside the rig's usual range.
- The guide's slow pitch and inchiku setups open two extra presets (`spj-reef`, `inchiku-reef`) that are not shown as
  designer chips.
- **Physics model limits:** a straight line, the same current at every depth, an anchored boat and no drag from the
  bait. Treat the numbers as an estimate.
- All tackle numbers (PE strength and diameter, reel capacity, rod ranges) are approximate and generic, not brand data.
- **The diagrams never shrink below 312 px wide** (so their labels stay ≥ 13 px). On a small phone (360×640) the rig
  close-up therefore pans inside its pane (it is focusable and scrolls with the arrow keys).
- **Phone portrait = sheet mode**: the diagram fills the screen; the parameters open in a bottom sheet from the action
  bar (Setup · Water · Targets · Rig on the designer, Rod · Reel · Line · Leader · Checks on the tackle screen) or by
  tapping the drawing (the sinker, the depth, the current arrows, a fish zone, the leader…). While a sheet is open the
  drawing keeps its size and pans; the water view keeps the seabed end in view. Done, Escape, the back button or a tap
  outside closes it. Landscape phones, tablets in landscape and desktops keep the side-by-side layout.
- **Action view** (the viewer's third key): a hand-drawn 3D canvas animation of how to work the rig, using the guide's
  cadences. The lure is drawn 12× life size; it is not part of the shared image. With reduced motion it starts paused
  and Next step walks through the phases.
- The gear checklist's "Clear all" confirm shows **Cancel before Clear**. Focus starts on Cancel, and Tab moves on to Clear.
- **25 target species** (the spec's 12 plus 13 smaller and reef fish caught around Batam, Rempang and Galang). The fish
  pictures are drawn by the app from a few shape parameters per species (no photos); they are illustrations, not to
  scale. "Typical catch" weights are approximate catches by Barelang boat anglers, not records; "Max reported" is the
  published maximum.
- **Gerut-gerut is the javelin grunter** (*Pomadasys kaakan*), not a sweetlips as the spec said: in Malaysian and
  Indonesian references gerut / gerot is the grunter, while sweetlips are **kaci**. Some anglers also say gerut for
  sweetlips.
- **Kakap merah is the Malabar red snapper** (*Lutjanus malabaricus*). The name is also used for other red snappers and
  for the mangrove jack, which has its own entry (**kakap bakau**, *L. argentimaculatus*). Jenahak is *L. johnii*
  (in Malaysia "ungar" means this fish). The **whiptail** (*Pentapodus setosus*) has no reliable Indonesian name; the
  local names anglers use for it (kerisi, pasir-pasir) are marked "(name varies)".
- **Fish tab** (`#fish`, deep link `#fish?id=kerapu`): a glossary of the 25 species (search by local, English,
  scientific or other names; filter by group) with biology, ID, behaviour, sizes, how to fish them around Barelang,
  handling risks and sources. Each fish swims in a small 2D tank (CSS animation; paused off screen, and starts paused
  with reduced motion). "Target in the designer" adds the fish to the rig's targets as one undo step. Other names that
  vary by place or source are marked "(name varies)". 3D swimming is on the roadmap. The tab is a lazy chunk that the
  service worker precaches, so it works offline.

## Privacy

There is no backend and no tracking. The rig lives in the URL hash (share links) and in `localStorage`
(`brd:last:v1` for the last rig, `brd:gear:v1` for the checklist, `brd:hint:v1` once the first-run tip has been
used) on your device. With storage blocked the app still works; it just forgets on reload.
The fonts load from Google Fonts, which sees the visitor's IP address; if they are blocked, system fonts are used.
The Fish tab shows photos loaded from Wikimedia Commons (and iNaturalist for some species); those sites see the
visitor's IP address. Photos seen once are kept for offline use.

## Credits

Fish photos are not part of this repository; they are shown from their source under these licences
(files shown unmodified; list generated by `node scripts/check-photos.mjs --credits`):

<!-- credits:start -->
- Kerapu (*Epinephelus coioides*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Epinephelus_coioides_Thailand.jpg)
- Kerapu sunu (*Plectropomus leopardus*): portioid, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Leopard_Coralgrouper,_Thailand_imported_from_iNaturalist_photo_328446756.jpg)
- Kakap merah (*Lutjanus malabaricus*): The U.S. Food and Drug Administration, Public domain, [source](https://commons.wikimedia.org/wiki/File:Lutjanus_malabaricus_(FDA_164).jpg) (reference specimen)
- Jenahak (*Lutjanus johnii*): Rick Stuart-Smith / Reef Life Survey, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:LutjanusJohniiRLS.jpg)
- Kakap bakau (*Lutjanus argentimaculatus*): 呂一起(Lu i-chi), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_argentimaculatus_Taiwan.png)
- Tanda-tanda (*Lutjanus russellii*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_russellii_332264993.jpg)
- Gerut-gerut (*Pomadasys kaakan*): Dinh D. Tran, FiMSeA / http://ffish.asia, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:PomadasKaakanffish.asia_(1).jpg)
- Kaci (*Plectorhinchus gibbosus*): Diego Delso, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Bakoko_l%C3%BAgrube_(Plectorhinchus_gibbosus),_Mah%C3%A9,_Seychelles,_2025-09-08,_DD_41.jpg)
- Lencam (*Lethrinus lentjan*): Jean-Lou Justine, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Lethrinus_lentjan_JNC1834.JPG)
- Siakap (*Lates calcarifer*): Mitch Ames, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lates_calcarifer,_2014-09-19a.jpg) (aquarium)
- Kerisi (*Nemipterus japonicus*): Hamid Badar Osmany, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Nemipterus_japonicus_Pakistan.png)
- Whiptail (*Pentapodus setosus*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Butterfly_whiptail_(Pentapodus_setosus)_(41471642691).jpg)
- Pasir-pasir (*Scolopsis vosmeri*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Scolopsis_vosmeri_333911116.jpg)
- Kunyit-kunyit (*Lutjanus lutjanus*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_lutjanus_332265268.jpg)
- Selar (*Selaroides leptolepis*): Wibowo Djatmiko (Wie146), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Selaro_leptole_100812-6052_tdp.jpg)
- Kembung (*Rastrelliger kanagurta*): Jean-Lou Justine, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Rastrelliger_kanagurta_JNC2855.JPG)
- Dingkis (*Siganus canaliculatus*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Siganus_canaliculatus,_Kampuan.jpg)
- Bulus-bulus (*Sillago sihama*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Sillago_sihama_Thailand.jpg)
- Talang-talang (*Scomberoides commersonnianus*): Abdullajid U. Basali, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Scomberoides_commersonnianus.jpg)
- Tenggiri (*Scomberomorus commerson*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Narrow-barred_spanish_mackerel_(Scomberomorus_commerson).jpg)
- GT / bubara (*Caranx ignobilis*): Dr. Dwayne Meadows, NOAA/NMFS/OPR, Public domain, [source](https://commons.wikimedia.org/wiki/File:Caranx_ignobilis.jpg)
- Gerong-gerong (*Gnathanodon speciosus*): Zoofoto!, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:20081218_100609_Haus_des_Meeres.jpg) (aquarium)
- Kuwe (*Caranx sexfasciatus*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Bigeye_trevally_(Caranx_sexfasciatus).jpg)
- Alu-alu (*Sphyraena jello*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Pickhandle_barracuda_(Sphyraena_jello).jpg)
- Cobia (*Rachycentron canadum*): Smithsonian Environmental Research Center, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Rachycentron_canadum_(S1015)_(15514961229).jpg) (juvenile)
<!-- credits:end -->
