# Barelang Rig Designer

**Plan your fishing rig before you leave the jetty.** A phone-first web app for anglers fishing the waters around
Batam, Rempang and Galang (Barelang), Riau Islands, Indonesia. Design a bottom or jigging rig, see how far your line
leans in the current, check that rod, reel, line and leader suit each other, and look up the fish you're after.

[![Deploy](https://github.com/vincentutama/barelang/actions/workflows/deploy.yml/badge.svg)](https://github.com/vincentutama/barelang/actions/workflows/deploy.yml)

### ▶ [Open the app](https://vincentutama.github.io/barelang/)

Works in any modern browser. Add it to your home screen and it works offline, even out at sea with no signal.

<p align="center">
  <img src="docs/screenshots/phone-designer.png" width="200" alt="Rig designer on a phone: a bottom paternoster with hooks, weak link and sinker, and the line angle">
  &nbsp;
  <img src="docs/screenshots/phone-tackle.png" width="200" alt="Water view on a phone: line leaning 22 degrees in a 0.6 m/s current over the reef">
  &nbsp;
  <img src="docs/screenshots/phone-fish-list.png" width="200" alt="Fish glossary on a phone: species cards with photos and typical weights">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-designer.png" width="820" alt="Desktop layout: settings on the left, the rig close-up and the water view side by side">
</p>

## What it does

- **Rig designer:** seven rigs (bottom paternoster, live bait float, slow pitch jig, speed jig, micro jig, inchiku
  / tai rubber, and egi for squid, cast from the jetty or fished tip-run from a boat). Set depth, current and water clarity, and the drawing, sinker or jig weight and line angle update as you go.
- **Water view:** shows how much line is out, how far the rig drifts from the boat and whether it holds bottom,
  with the target fish's zone drawn in.
- **Action view:** an animated 3D sketch of how to work each jig or lure.
- **Tackle check:** rod, reel, line and leader are checked against each other and against the rig, with plain
  warnings and a fix, like "the leader is much stronger than the main line, so the braid breaks first", "a big fish
  could spool you" or "the jig is outside the rod's range".
- **Fish glossary:** 53 species from around Barelang, with local, English and scientific names, a real photo,
  ID features, behaviour, typical size and how to catch them. 44 are targets (fish, squid and cuttlefish): tap
  "Target in the designer" to rig for one. The other 9 rays and sharks are **know & release**, with their
  conservation status, safe handling and how to let them go; the app never suggests a rig for them.
- **Guide:** how to fish each rig (drop, wait, wind, lift), picking weight, colour and time, monsoon seasons, and a
  trip checklist.
- **Share:** every rig is a link. Send it to your fishing mates, or save it as an image.

## Good to know

- The numbers are **estimates** from a simple model: a straight line, the same current at every depth and an anchored
  boat. Use them to compare setups, not as exact values. Details are in [docs/NOTES.md](docs/NOTES.md).
- Tackle numbers (line strength and diameter, reel capacity, rod ranges) are generic, not from any one brand.
- Local fish names vary from island to island. Uncertain ones are marked "(name varies)".

## Privacy

There's no account, no backend and no tracking. Your rig lives in the link and in your browser's local storage
(`brd:last:v1` for the last rig, `brd:gear:v1` for the checklist, `brd:hint:v1` for the first-run tip). With storage
blocked the app still works; it just forgets on reload.

Two outside services see your IP address: Google Fonts, for the typefaces (system fonts are used if it's blocked), and
Wikimedia Commons, for the fish photos (iNaturalist for some species). Photos you've viewed once are kept for offline use.

## Development

Vanilla TypeScript (strict), Vite, Vitest and vite-plugin-pwa. There are **no runtime dependencies**. Needs Node.js ≥ 22.12
(CI uses Node 24).

```sh
npm ci               # install exact dev dependencies
npm run dev          # dev server (no service worker in dev)
npm test -- --run    # unit tests: physics, checks, state and share links, diagrams, species data
npm run build        # type-check + production build into dist/ (with manifest and service worker)
npm run preview      # serve dist/ at http://localhost:4173/barelang-rig-designer/
```

### Deploying your own copy to GitHub Pages

1. Fork or push this project to the `main` branch of a GitHub repository.
2. In the repository, set **Settings › Pages › Build and deployment › Source** to **GitHub Actions**.
3. Push to `main`. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests, builds and deploys
   to `https://<user>.github.io/<repo-name>/`.

The Vite `base` path comes from the `BASE` environment variable. The workflow sets it to `/<repo-name>/`, and the local
default is `/barelang-rig-designer/`. To build locally for another path:

- PowerShell: `$env:BASE='/my-repo/'; npm run build`
- Git Bash: `MSYS_NO_PATHCONV=1 BASE=/my-repo/ npm run build` (stops Git Bash turning `/my-repo/` into a Windows path)

### Icons

`public/icon.svg` and `public/maskable.svg` (art inside the maskable safe zone) are the sources. The PNGs are committed;
re-render them with headless Chrome by running `sh scripts/make-icons.sh` from the repo root (Git Bash).

### Troubleshooting

- **Windows, "Cannot read properties of undefined (reading 'config')" in tests:** a lower-case drive letter in the
  working directory (`d:\…`) makes Vitest load its runner twice. `npm test` goes through `scripts/vitest.mjs`, which
  re-launches Vitest from the upper-case path, so always run tests with `npm test -- --run`.
- Don't run two Vitest processes at once in the same checkout.
- After `npm install` on Windows, check the lockfile still lists the Linux bindings CI needs:
  `grep -c "linux-x64-gnu" package-lock.json` must be more than 0.

### Measured (2026-12-16, local preview build)

- Lighthouse 13.6.0 mobile, median of 3 runs (Performance / Accessibility): `#designer` 98 / 100, `#tackle` 97 / 100,
  `#fish` 96 / 100, `#guide` 97 / 100, with no layout shift (CLS 0) on these routes. Species pages score 84–89 because
  their photo loads from Wikimedia or iNaturalist. Scores on GitHub Pages will vary with network and device.
- Render time per drag frame (4× CPU throttle): 5.9–7.3 ms on average.

See [ROADMAP.md](ROADMAP.md) for what's planned next.

## Licence

The code is released under the [MIT License](LICENSE). The fish photos are not part of this repository and keep their
own licences, listed below.

## Credits

Fish photos are not part of this repository; they are shown from their source under these licences
(files shown unmodified; list generated by `node scripts/check-photos.mjs --credits`):

<!-- credits:start -->
- Kerapu (*Epinephelus coioides*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Epinephelus_coioides_Thailand.jpg)
- Kerapu sunu (*Plectropomus leopardus*): portioid, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Leopard_Coralgrouper,_Thailand_imported_from_iNaturalist_photo_328446756.jpg)
- Kakap merah (*Lutjanus malabaricus*): The U.S. Food and Drug Administration, Public domain, [source](https://commons.wikimedia.org/wiki/File:Lutjanus_malabaricus_(FDA_164).jpg) (reference specimen)
- Kakap merah (crimson) (*Lutjanus erythropterus*): Hamid Badar Osmany, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:LutjErthy.png)
- Jenahak (*Lutjanus johnii*): Rick Stuart-Smith / Reef Life Survey, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:LutjanusJohniiRLS.jpg)
- Kakap bakau (*Lutjanus argentimaculatus*): 呂一起(Lu i-chi), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_argentimaculatus_Taiwan.png)
- Tanda-tanda (*Lutjanus russellii*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_russellii_332264993.jpg)
- Mentimun (*Lutjanus monostigma*): Rob, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_monostigma.jpg)
- Gerut-gerut (*Pomadasys kaakan*): Dinh D. Tran, FiMSeA / http://ffish.asia, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:PomadasKaakanffish.asia_(1).jpg)
- Kaci (*Plectorhinchus gibbosus*): Diego Delso, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Bakoko_l%C3%BAgrube_(Plectorhinchus_gibbosus),_Mah%C3%A9,_Seychelles,_2025-09-08,_DD_41.jpg)
- Lencam (*Lethrinus lentjan*): Jean-Lou Justine, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Lethrinus_lentjan_JNC1834.JPG)
- Siakap (*Lates calcarifer*): Mitch Ames, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lates_calcarifer,_2014-09-19a.jpg) (aquarium)
- Kurau (*Eleutheronema tetradactylum*): BEDO (Thailand), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Eleutheronema_tetradactylum(Shaw,_1804).jpg)
- Buna (*Platax batavianus*): Rick Stuart-Smith / Reef Life Survey., [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Platax_batavianus_RLS.jpg)
- Ketarap (*Scarus ghobban*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Bluebarred_parrotfish_(Scarus_ghobban).jpg)
- Kerisi (*Nemipterus japonicus*): Hamid Badar Osmany, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Nemipterus_japonicus_Pakistan.png)
- Whiptail (*Pentapodus setosus*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Butterfly_whiptail_(Pentapodus_setosus)_(41471642691).jpg)
- Pasir-pasir (*Scolopsis vosmeri*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Scolopsis_vosmeri_333911116.jpg)
- Kunyit-kunyit (*Lutjanus lutjanus*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Lutjanus_lutjanus_332265268.jpg)
- Biji nangka (*Upeneus sulphureus*): Nicola Crockford, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://www.inaturalist.org/observations/329113634)
- Selar (*Selaroides leptolepis*): Wibowo Djatmiko (Wie146), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Selaro_leptole_100812-6052_tdp.jpg)
- Mentimah (*Alepes kleinii*): Hamid Badar Osmany, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Alepes_kleinii_Pakistan.png)
- Kembung (*Rastrelliger kanagurta*): Jean-Lou Justine, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Rastrelliger_kanagurta_JNC2855.JPG)
- Dingkis (*Siganus canaliculatus*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Siganus_canaliculatus,_Kampuan.jpg)
- Baronang totol (*Siganus guttatus*): Elias Levy, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Siganus_guttatus_Golden_Rabbitfish.jpg)
- Lebam (*Siganus javus*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Java_rabbitfish_(Siganus_javus)_(32673145377).jpg)
- Bulus-bulus (*Sillago sihama*): Sahat Ratmuangkhwang, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Sillago_sihama_Thailand.jpg)
- Kapasan (*Gerres filamentosus*): BEDO (Thailand), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Gerres_filamentosus_(Cuvier,_1829).jpg)
- Mengkerong (*Pelates quadrilineatus*): 葉子, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), [source](https://commons.wikimedia.org/wiki/File:Pelates_quadrilineatus_92578358.jpg)
- Kerosok (*Monacanthus chinensis*): Richard Ling, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0), [source](https://commons.wikimedia.org/wiki/File:Monacanthus_chinensis.jpg)
- Kitang (*Scatophagus argus*): Fokko Toelstede, Wikipedia-User „Nyks“, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Scatophagus_argus.jpg) (aquarium)
- Talang-talang (*Scomberoides commersonnianus*): Abdullajid U. Basali, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Scomberoides_commersonnianus.jpg)
- Tenggiri (*Scomberomorus commerson*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Narrow-barred_spanish_mackerel_(Scomberomorus_commerson).jpg)
- GT / bubara (*Caranx ignobilis*): Dr. Dwayne Meadows, NOAA/NMFS/OPR, Public domain, [source](https://commons.wikimedia.org/wiki/File:Caranx_ignobilis.jpg)
- Gerong-gerong (*Gnathanodon speciosus*): Zoofoto!, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:20081218_100609_Haus_des_Meeres.jpg) (aquarium)
- Kuwe (*Caranx sexfasciatus*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Bigeye_trevally_(Caranx_sexfasciatus).jpg)
- Kuwe macan (*Carangoides fulvoguttatus*): Kare Kare, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Goldspotted_trevally.JPG)
- Sagai (*Carangoides coeruleopinnatus*): Kare Kare, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [source](https://commons.wikimedia.org/wiki/File:Coastal_trevally_Bali.jpg)
- Alu-alu (*Sphyraena jello*): Rickard Zerpe, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Pickhandle_barracuda_(Sphyraena_jello).jpg)
- Todak (*Tylosurus crocodilus*): SJasminum, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Tylosurus_crocodilus_(Balo)_01.jpg) (fresh catch)
- Cobia (*Rachycentron canadum*): Smithsonian Environmental Research Center, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [source](https://commons.wikimedia.org/wiki/File:Rachycentron_canadum_(S1015)_(15514961229).jpg) (juvenile)
- Cumi-cumi (*Uroteuthis spp.*): Karim Haddad, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Uroteuthis_duvaucelii_122342233.jpg) (Indian squid (Uroteuthis duvaucelii), one of the local cumi-cumi)
- Bigfin reef squid · Sotong (*Sepioteuthis lessoniana*): Diego Delso, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Calamar_de_arrecifes_(Sepioteuthis_lessoniana),_Nosy_Iranja,_Madagascar,_2025-09-17,_DD_134.jpg)
- Cuttlefish · Sotong (*Sepiidae*): portioid, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Acanthosepion_pharaonis.jpg) (Pharaoh cuttlefish (Acanthosepion pharaonis))
- Pari totol (*Taeniura lymma*): Diego Delso, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Raya_de_arrecife_(Taeniura_lymma),_mar_Rojo,_Egipto,_2023_(cropped).jpg)
- Pari blentik (*Neotrygon orientalis*): Pauline Walsh Jacobson, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://www.inaturalist.org/observations/179853264)
- Pari bintang (*Maculabatis gerrardi*): Ashwit Shetty, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://www.inaturalist.org/observations/243381041) (market catch, snout under another ray)
- Pari ekor lembu (*Pastinachus ater*): stekkelpak (iNaturalist user), [CC0](https://creativecommons.org/publicdomain/zero/1.0/), [source](https://www.inaturalist.org/observations/152634219)
- Pari macan (*Himantura uarnak*): Dr. Raju Kasambe, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Reticulate_Whipray_Himantura_uarnak_01.jpg) (fish market)
- Pari burung (*Aetobatus ocellatus*): Ewout Knoester, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://www.inaturalist.org/observations/13088235)
- Pari kikir (*Glaucostegus typus*): Anne Hoggett, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [source](https://commons.wikimedia.org/wiki/File:Glaucostegus_typus.jpg)
- Pari kekeh (*Rhynchobatus australiae*): Geoff Shuetrim, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0), [source](https://commons.wikimedia.org/wiki/File:Rhynchobatus_australiae_5463280.jpg)
- Hiu karang sirip hitam (*Carcharhinus melanopterus*): Charles J. Sharp, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [source](https://commons.wikimedia.org/wiki/File:Blacktip_reef_shark_(Carcharhinus_melanopterus)_Moorea.jpg)
<!-- credits:end -->
