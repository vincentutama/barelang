// Real-life photos for the Fish tab (PLAN-PHOTOS CP8p, PHOTOS-CP9 CP9b). Hotlinked from the source, never copied into the repo.
// Generated from the Wikimedia Commons API (author/licence/size are API data, not typed by hand); ID checks in
// .agent/PHOTOS.md and PROGRESS (CP9b). `null` = no verified photo yet. Imported only from views/fish.ts (lazy fish chunk).

export type Licence =
  | 'Public domain'
  | 'CC0'
  | 'CC BY 2.0'
  | 'CC BY 2.5'
  | 'CC BY 3.0'
  | 'CC BY 4.0'
  | 'CC BY-SA 2.0'
  | 'CC BY-SA 2.5'
  | 'CC BY-SA 3.0'
  | 'CC BY-SA 4.0';

export interface Photo {
  /** detail size: the 960 px thumb, or the original when it is narrower */
  src: string;
  /** list size: the 250 px thumb (or the original when narrower) */
  thumb: string;
  /** size of `src` */
  w: number;
  h: number;
  alt: string;
  author: string;
  licence: Licence;
  licenceUrl: string | null;
  /** file page (Commons) or observation page (iNaturalist) */
  sourceUrl: string;
  source: 'Wikimedia Commons' | 'iNaturalist';
  note?: string;
}

/** One entry per species id, glossary order. */
export const PHOTOS: Readonly<Record<string, Photo | null>> = {
  'orange-spotted-grouper': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Epinephelus_coioides_Thailand.jpg/500px-Epinephelus_coioides_Thailand.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Epinephelus_coioides_Thailand.jpg/250px-Epinephelus_coioides_Thailand.jpg",
    w: 500,
    h: 375,
    alt: "Orange-spotted grouper, fresh specimen, side view",
    author: "Sahat Ratmuangkhwang",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Epinephelus_coioides_Thailand.jpg",
    source: "Wikimedia Commons"
  },
  sunu: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Leopard_Coralgrouper%2C_Thailand_imported_from_iNaturalist_photo_328446756.jpg/960px-Leopard_Coralgrouper%2C_Thailand_imported_from_iNaturalist_photo_328446756.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Leopard_Coralgrouper%2C_Thailand_imported_from_iNaturalist_photo_328446756.jpg/250px-Leopard_Coralgrouper%2C_Thailand_imported_from_iNaturalist_photo_328446756.jpg",
    w: 960,
    h: 599,
    alt: "Leopard coral grouper, live fish on the reef, side view",
    author: "portioid",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Leopard_Coralgrouper,_Thailand_imported_from_iNaturalist_photo_328446756.jpg",
    source: "Wikimedia Commons"
  },
  'malabar-red-snapper': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Lutjanus_malabaricus_%28FDA_164%29.jpg/960px-Lutjanus_malabaricus_%28FDA_164%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Lutjanus_malabaricus_%28FDA_164%29.jpg/250px-Lutjanus_malabaricus_%28FDA_164%29.jpg",
    w: 960,
    h: 720,
    alt: "Malabar red snapper, reference specimen with a colour chart, side view",
    author: "The U.S. Food and Drug Administration",
    licence: "Public domain",
    licenceUrl: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lutjanus_malabaricus_(FDA_164).jpg",
    source: "Wikimedia Commons",
    note: "reference specimen"
  },
  'crimson-snapper': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/LutjErthy.png/500px-LutjErthy.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/LutjErthy.png/250px-LutjErthy.png",
    w: 500,
    h: 316,
    alt: "Crimson snapper, fresh specimen with a ruler, side view",
    author: "Hamid Badar Osmany",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:LutjErthy.png",
    source: "Wikimedia Commons"
  },
  jenahak: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/LutjanusJohniiRLS.jpg/500px-LutjanusJohniiRLS.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/LutjanusJohniiRLS.jpg/250px-LutjanusJohniiRLS.jpg",
    w: 500,
    h: 333,
    alt: "Golden snapper, live fish underwater, side view",
    author: "Rick Stuart-Smith / Reef Life Survey",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:LutjanusJohniiRLS.jpg",
    source: "Wikimedia Commons"
  },
  'kakap-bakau': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Lutjanus_argentimaculatus_Taiwan.png/500px-Lutjanus_argentimaculatus_Taiwan.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Lutjanus_argentimaculatus_Taiwan.png/250px-Lutjanus_argentimaculatus_Taiwan.png",
    w: 500,
    h: 251,
    alt: "Mangrove jack, live adult underwater, side view",
    author: "呂一起(Lu i-chi)",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lutjanus_argentimaculatus_Taiwan.png",
    source: "Wikimedia Commons"
  },
  tanda: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Lutjanus_russellii_332264993.jpg/960px-Lutjanus_russellii_332264993.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Lutjanus_russellii_332264993.jpg/250px-Lutjanus_russellii_332264993.jpg",
    w: 960,
    h: 686,
    alt: "Russell's snapper, live fish underwater, side view",
    author: "portioid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lutjanus_russellii_332264993.jpg",
    source: "Wikimedia Commons"
  },
  mentimun: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Lutjanus_monostigma.jpg/960px-Lutjanus_monostigma.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Lutjanus_monostigma.jpg/250px-Lutjanus_monostigma.jpg",
    w: 960,
    h: 768,
    alt: "One-spot snapper, live fish, side view: pale body, yellow fins and a dark spot under the soft dorsal fin",
    author: "Rob",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lutjanus_monostigma.jpg",
    source: "Wikimedia Commons"
  },
  gerut: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/PomadasKaakanffish.asia_%281%29.jpg/960px-PomadasKaakanffish.asia_%281%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/PomadasKaakanffish.asia_%281%29.jpg/250px-PomadasKaakanffish.asia_%281%29.jpg",
    w: 960,
    h: 638,
    alt: "Javelin grunter, fresh specimen, side view",
    author: "Dinh D. Tran, FiMSeA / http://ffish.asia",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:PomadasKaakanffish.asia_(1).jpg",
    source: "Wikimedia Commons"
  },
  kaci: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Bakoko_l%C3%BAgrube_%28Plectorhinchus_gibbosus%29%2C_Mah%C3%A9%2C_Seychelles%2C_2025-09-08%2C_DD_41.jpg/960px-Bakoko_l%C3%BAgrube_%28Plectorhinchus_gibbosus%29%2C_Mah%C3%A9%2C_Seychelles%2C_2025-09-08%2C_DD_41.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Bakoko_l%C3%BAgrube_%28Plectorhinchus_gibbosus%29%2C_Mah%C3%A9%2C_Seychelles%2C_2025-09-08%2C_DD_41.jpg/250px-Bakoko_l%C3%BAgrube_%28Plectorhinchus_gibbosus%29%2C_Mah%C3%A9%2C_Seychelles%2C_2025-09-08%2C_DD_41.jpg",
    w: 960,
    h: 497,
    alt: "Black sweetlips, live adult underwater, side view",
    author: "Diego Delso",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bakoko_l%C3%BAgrube_(Plectorhinchus_gibbosus),_Mah%C3%A9,_Seychelles,_2025-09-08,_DD_41.jpg",
    source: "Wikimedia Commons"
  },
  lencam: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Lethrinus_lentjan_JNC1834.JPG/960px-Lethrinus_lentjan_JNC1834.JPG",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Lethrinus_lentjan_JNC1834.JPG/250px-Lethrinus_lentjan_JNC1834.JPG",
    w: 960,
    h: 680,
    alt: "Pink ear emperor, fresh specimen with a colour chart, side view",
    author: "Jean-Lou Justine",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lethrinus_lentjan_JNC1834.JPG",
    source: "Wikimedia Commons"
  },
  siakap: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Lates_calcarifer%2C_2014-09-19a.jpg/960px-Lates_calcarifer%2C_2014-09-19a.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Lates_calcarifer%2C_2014-09-19a.jpg/250px-Lates_calcarifer%2C_2014-09-19a.jpg",
    w: 960,
    h: 720,
    alt: "Barramundi, live fish in an aquarium, side view",
    author: "Mitch Ames",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lates_calcarifer,_2014-09-19a.jpg",
    source: "Wikimedia Commons",
    note: "aquarium"
  },
  kurau: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Eleutheronema_tetradactylum%28Shaw%2C_1804%29.jpg/500px-Eleutheronema_tetradactylum%28Shaw%2C_1804%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Eleutheronema_tetradactylum%28Shaw%2C_1804%29.jpg/250px-Eleutheronema_tetradactylum%28Shaw%2C_1804%29.jpg",
    w: 500,
    h: 375,
    alt: "Fourfinger threadfin, fresh specimen, side view: silver body, two dorsal fins and the free pectoral filaments under the head",
    author: "BEDO (Thailand)",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Eleutheronema_tetradactylum(Shaw,_1804).jpg",
    source: "Wikimedia Commons"
  },
  buna: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Platax_batavianus_RLS.jpg/960px-Platax_batavianus_RLS.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Platax_batavianus_RLS.jpg/250px-Platax_batavianus_RLS.jpg",
    w: 960,
    h: 638,
    alt: "Humpback batfish, adult on a reef, side view: tall silvery body with a dark bar through the eye",
    author: "Rick Stuart-Smith / Reef Life Survey.",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Platax_batavianus_RLS.jpg",
    source: "Wikimedia Commons"
  },
  ketarap: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Bluebarred_parrotfish_%28Scarus_ghobban%29.jpg/960px-Bluebarred_parrotfish_%28Scarus_ghobban%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Bluebarred_parrotfish_%28Scarus_ghobban%29.jpg/250px-Bluebarred_parrotfish_%28Scarus_ghobban%29.jpg",
    w: 960,
    h: 720,
    alt: "Blue-barred parrotfish, live fish, side view: yellow-orange scales edged with blue and a beak-like mouth",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bluebarred_parrotfish_(Scarus_ghobban).jpg",
    source: "Wikimedia Commons"
  },
  kerisi: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Nemipterus_japonicus_Pakistan.png/500px-Nemipterus_japonicus_Pakistan.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Nemipterus_japonicus_Pakistan.png/250px-Nemipterus_japonicus_Pakistan.png",
    w: 500,
    h: 237,
    alt: "Japanese threadfin bream, fresh specimen, side view",
    author: "Hamid Badar Osmany",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nemipterus_japonicus_Pakistan.png",
    source: "Wikimedia Commons"
  },
  'whiptail-bream': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Butterfly_whiptail_%28Pentapodus_setosus%29_%2841471642691%29.jpg/960px-Butterfly_whiptail_%28Pentapodus_setosus%29_%2841471642691%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Butterfly_whiptail_%28Pentapodus_setosus%29_%2841471642691%29.jpg/250px-Butterfly_whiptail_%28Pentapodus_setosus%29_%2841471642691%29.jpg",
    w: 960,
    h: 720,
    alt: "Butterfly whiptail, live fish over sand, side view",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Butterfly_whiptail_(Pentapodus_setosus)_(41471642691).jpg",
    source: "Wikimedia Commons"
  },
  pasir: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Scolopsis_vosmeri_333911116.jpg/960px-Scolopsis_vosmeri_333911116.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Scolopsis_vosmeri_333911116.jpg/250px-Scolopsis_vosmeri_333911116.jpg",
    w: 960,
    h: 658,
    alt: "Whitecheek monocle bream, live fish over sand, side view",
    author: "portioid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Scolopsis_vosmeri_333911116.jpg",
    source: "Wikimedia Commons"
  },
  kunyit: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Lutjanus_lutjanus_332265268.jpg/960px-Lutjanus_lutjanus_332265268.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Lutjanus_lutjanus_332265268.jpg/250px-Lutjanus_lutjanus_332265268.jpg",
    w: 960,
    h: 659,
    alt: "Bigeye snapper, live fish underwater, side view",
    author: "portioid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lutjanus_lutjanus_332265268.jpg",
    source: "Wikimedia Commons"
  },
  'biji-nangka': {
    src: "https://inaturalist-open-data.s3.amazonaws.com/photos/596513316/medium.jpg",
    thumb: "https://inaturalist-open-data.s3.amazonaws.com/photos/596513316/small.jpg",
    w: 500,
    h: 282,
    alt: "Sulphur goatfish, live fish on sand, side view: two orange stripes along the body and no bars on the tail",
    author: "Nicola Crockford",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://www.inaturalist.org/observations/329113634",
    source: "iNaturalist"
  },
  selar: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Selaro_leptole_100812-6052_tdp.jpg/960px-Selaro_leptole_100812-6052_tdp.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Selaro_leptole_100812-6052_tdp.jpg/250px-Selaro_leptole_100812-6052_tdp.jpg",
    w: 960,
    h: 497,
    alt: "Yellowstripe scad, fresh market fish, side view",
    author: "Wibowo Djatmiko (Wie146)",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Selaro_leptole_100812-6052_tdp.jpg",
    source: "Wikimedia Commons"
  },
  mentimah: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Alepes_kleinii_Pakistan.png/500px-Alepes_kleinii_Pakistan.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Alepes_kleinii_Pakistan.png/250px-Alepes_kleinii_Pakistan.png",
    w: 500,
    h: 297,
    alt: "Razorbelly scad, fresh specimen beside a tape measure, side view: dark bands, a black spot on the gill cover and a yellowish tail",
    author: "Hamid Badar Osmany",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Alepes_kleinii_Pakistan.png",
    source: "Wikimedia Commons"
  },
  kembung: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Rastrelliger_kanagurta_JNC2855.JPG/960px-Rastrelliger_kanagurta_JNC2855.JPG",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Rastrelliger_kanagurta_JNC2855.JPG/250px-Rastrelliger_kanagurta_JNC2855.JPG",
    w: 960,
    h: 469,
    alt: "Indian mackerel, fresh market fish, side view",
    author: "Jean-Lou Justine",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rastrelliger_kanagurta_JNC2855.JPG",
    source: "Wikimedia Commons"
  },
  dingkis: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Siganus_canaliculatus%2C_Kampuan.jpg/500px-Siganus_canaliculatus%2C_Kampuan.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Siganus_canaliculatus%2C_Kampuan.jpg/250px-Siganus_canaliculatus%2C_Kampuan.jpg",
    w: 500,
    h: 382,
    alt: "White-spotted rabbitfish, fresh market fish, side view",
    author: "Sahat Ratmuangkhwang",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siganus_canaliculatus,_Kampuan.jpg",
    source: "Wikimedia Commons"
  },
  'baronang-totol': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Siganus_guttatus_Golden_Rabbitfish.jpg/960px-Siganus_guttatus_Golden_Rabbitfish.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Siganus_guttatus_Golden_Rabbitfish.jpg/250px-Siganus_guttatus_Golden_Rabbitfish.jpg",
    w: 960,
    h: 720,
    alt: "Golden rabbitfish, live fish, side view: dense orange spots and a bright yellow spot below the rear of the dorsal fin",
    author: "Elias Levy",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siganus_guttatus_Golden_Rabbitfish.jpg",
    source: "Wikimedia Commons"
  },
  lebam: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Java_rabbitfish_%28Siganus_javus%29_%2832673145377%29.jpg/960px-Java_rabbitfish_%28Siganus_javus%29_%2832673145377%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Java_rabbitfish_%28Siganus_javus%29_%2832673145377%29.jpg/250px-Java_rabbitfish_%28Siganus_javus%29_%2832673145377%29.jpg",
    w: 960,
    h: 720,
    alt: "Streaked spinefoot, live fish, side view: small white spots on the upper body and wavy pale lines on the flanks",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Java_rabbitfish_(Siganus_javus)_(32673145377).jpg",
    source: "Wikimedia Commons"
  },
  bulus: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Sillago_sihama_Thailand.jpg/500px-Sillago_sihama_Thailand.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Sillago_sihama_Thailand.jpg/250px-Sillago_sihama_Thailand.jpg",
    w: 500,
    h: 375,
    alt: "Silver sillago, fresh specimen, side view",
    author: "Sahat Ratmuangkhwang",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sillago_sihama_Thailand.jpg",
    source: "Wikimedia Commons"
  },
  kapasan: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Gerres_filamentosus_%28Cuvier%2C_1829%29.jpg/500px-Gerres_filamentosus_%28Cuvier%2C_1829%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Gerres_filamentosus_%28Cuvier%2C_1829%29.jpg/250px-Gerres_filamentosus_%28Cuvier%2C_1829%29.jpg",
    w: 500,
    h: 333,
    alt: "Whipfin silver-biddy, fresh specimen, side view: deep silver body and the long filament on the dorsal fin",
    author: "BEDO (Thailand)",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Gerres_filamentosus_(Cuvier,_1829).jpg",
    source: "Wikimedia Commons"
  },
  mengkerong: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Pelates_quadrilineatus_92578358.jpg/960px-Pelates_quadrilineatus_92578358.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Pelates_quadrilineatus_92578358.jpg/250px-Pelates_quadrilineatus_92578358.jpg",
    w: 960,
    h: 576,
    alt: "Fourlined terapon, fresh fish, side view: silver body with dark lengthwise lines",
    author: "葉子",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pelates_quadrilineatus_92578358.jpg",
    source: "Wikimedia Commons"
  },
  kerosok: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Monacanthus_chinensis.jpg/960px-Monacanthus_chinensis.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Monacanthus_chinensis.jpg/250px-Monacanthus_chinensis.jpg",
    w: 960,
    h: 720,
    alt: "Fan-bellied leatherjacket, live fish, side view: mottled brown body with the belly flap spread like a fan",
    author: "Richard Ling",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Monacanthus_chinensis.jpg",
    source: "Wikimedia Commons"
  },
  kitang: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Scatophagus_argus.jpg/960px-Scatophagus_argus.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Scatophagus_argus.jpg/250px-Scatophagus_argus.jpg",
    w: 960,
    h: 640,
    alt: "Spotted scat, live fish, side view: deep, flat silvery body covered in round black spots",
    author: "Fokko Toelstede, Wikipedia-User „Nyks“",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Scatophagus_argus.jpg",
    source: "Wikimedia Commons",
    note: "aquarium"
  },
  talang: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Scomberoides_commersonnianus.jpg/500px-Scomberoides_commersonnianus.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Scomberoides_commersonnianus.jpg/250px-Scomberoides_commersonnianus.jpg",
    w: 500,
    h: 375,
    alt: "Talang queenfish, live school underwater, side view",
    author: "Abdullajid U. Basali",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Scomberoides_commersonnianus.jpg",
    source: "Wikimedia Commons"
  },
  tenggiri: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Narrow-barred_spanish_mackerel_%28Scomberomorus_commerson%29.jpg/960px-Narrow-barred_spanish_mackerel_%28Scomberomorus_commerson%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Narrow-barred_spanish_mackerel_%28Scomberomorus_commerson%29.jpg/250px-Narrow-barred_spanish_mackerel_%28Scomberomorus_commerson%29.jpg",
    w: 960,
    h: 720,
    alt: "Narrow-barred Spanish mackerel, live fish underwater, side view",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Narrow-barred_spanish_mackerel_(Scomberomorus_commerson).jpg",
    source: "Wikimedia Commons"
  },
  gt: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Caranx_ignobilis.jpg/960px-Caranx_ignobilis.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Caranx_ignobilis.jpg/250px-Caranx_ignobilis.jpg",
    w: 960,
    h: 720,
    alt: "Giant trevally, live adult underwater, three-quarter side view",
    author: "Dr. Dwayne Meadows, NOAA/NMFS/OPR",
    licence: "Public domain",
    licenceUrl: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Caranx_ignobilis.jpg",
    source: "Wikimedia Commons"
  },
  gerong: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/20081218_100609_Haus_des_Meeres.jpg/960px-20081218_100609_Haus_des_Meeres.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/20081218_100609_Haus_des_Meeres.jpg/250px-20081218_100609_Haus_des_Meeres.jpg",
    w: 960,
    h: 638,
    alt: "Golden trevally, live fish in an aquarium, side view",
    author: "Zoofoto!",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:20081218_100609_Haus_des_Meeres.jpg",
    source: "Wikimedia Commons",
    note: "aquarium"
  },
  'bigeye-trevally': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Bigeye_trevally_%28Caranx_sexfasciatus%29.jpg/960px-Bigeye_trevally_%28Caranx_sexfasciatus%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Bigeye_trevally_%28Caranx_sexfasciatus%29.jpg/250px-Bigeye_trevally_%28Caranx_sexfasciatus%29.jpg",
    w: 960,
    h: 720,
    alt: "Bigeye trevally, live school underwater, side view",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bigeye_trevally_(Caranx_sexfasciatus).jpg",
    source: "Wikimedia Commons"
  },
  'yellowspotted-trevally': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Goldspotted_trevally.JPG/960px-Goldspotted_trevally.JPG",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Goldspotted_trevally.JPG/250px-Goldspotted_trevally.JPG",
    w: 960,
    h: 454,
    alt: "Yellowspotted trevally, fresh catch, side view",
    author: "Kare Kare",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Goldspotted_trevally.JPG",
    source: "Wikimedia Commons"
  },
  'coastal-trevally': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Coastal_trevally_Bali.jpg/960px-Coastal_trevally_Bali.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Coastal_trevally_Bali.jpg/250px-Coastal_trevally_Bali.jpg",
    w: 960,
    h: 472,
    alt: "Coastal trevally, fresh catch, side view",
    author: "Kare Kare",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Coastal_trevally_Bali.jpg",
    source: "Wikimedia Commons"
  },
  'pickhandle-barracuda': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Pickhandle_barracuda_%28Sphyraena_jello%29.jpg/960px-Pickhandle_barracuda_%28Sphyraena_jello%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Pickhandle_barracuda_%28Sphyraena_jello%29.jpg/250px-Pickhandle_barracuda_%28Sphyraena_jello%29.jpg",
    w: 960,
    h: 720,
    alt: "Pickhandle barracuda, live fish underwater, side view",
    author: "Rickard Zerpe",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pickhandle_barracuda_(Sphyraena_jello).jpg",
    source: "Wikimedia Commons"
  },
  todak: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Tylosurus_crocodilus_%28Balo%29_01.jpg/960px-Tylosurus_crocodilus_%28Balo%29_01.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Tylosurus_crocodilus_%28Balo%29_01.jpg/250px-Tylosurus_crocodilus_%28Balo%29_01.jpg",
    w: 960,
    h: 294,
    alt: "Hound needlefish, two fresh fish on a mat, side view: long beak-like jaws and a deeply notched tail",
    author: "SJasminum",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tylosurus_crocodilus_(Balo)_01.jpg",
    source: "Wikimedia Commons",
    note: "fresh catch"
  },
  cobia: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Rachycentron_canadum_%28S1015%29_%2815514961229%29.jpg/960px-Rachycentron_canadum_%28S1015%29_%2815514961229%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Rachycentron_canadum_%28S1015%29_%2815514961229%29.jpg/250px-Rachycentron_canadum_%28S1015%29_%2815514961229%29.jpg",
    w: 960,
    h: 224,
    alt: "Cobia, fresh juvenile specimen, side view",
    author: "Smithsonian Environmental Research Center",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rachycentron_canadum_(S1015)_(15514961229).jpg",
    source: "Wikimedia Commons",
    note: "juvenile"
  },
  'pencil-squid': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Uroteuthis_duvaucelii_122342233.jpg/960px-Uroteuthis_duvaucelii_122342233.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Uroteuthis_duvaucelii_122342233.jpg/250px-Uroteuthis_duvaucelii_122342233.jpg",
    w: 960,
    h: 720,
    alt: "Pencil squid, an Indian squid (Uroteuthis duvaucelii), fresh catch, top view",
    author: "Karim Haddad",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Uroteuthis_duvaucelii_122342233.jpg",
    source: "Wikimedia Commons",
    note: "Indian squid (Uroteuthis duvaucelii), one of the local cumi-cumi"
  },
  'bigfin-reef-squid': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Calamar_de_arrecifes_%28Sepioteuthis_lessoniana%29%2C_Nosy_Iranja%2C_Madagascar%2C_2025-09-17%2C_DD_134.jpg/960px-Calamar_de_arrecifes_%28Sepioteuthis_lessoniana%29%2C_Nosy_Iranja%2C_Madagascar%2C_2025-09-17%2C_DD_134.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Calamar_de_arrecifes_%28Sepioteuthis_lessoniana%29%2C_Nosy_Iranja%2C_Madagascar%2C_2025-09-17%2C_DD_134.jpg/250px-Calamar_de_arrecifes_%28Sepioteuthis_lessoniana%29%2C_Nosy_Iranja%2C_Madagascar%2C_2025-09-17%2C_DD_134.jpg",
    w: 960,
    h: 640,
    alt: "Bigfin reef squid, live squid at night, side view",
    author: "Diego Delso",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Calamar_de_arrecifes_(Sepioteuthis_lessoniana),_Nosy_Iranja,_Madagascar,_2025-09-17,_DD_134.jpg",
    source: "Wikimedia Commons"
  },
  cuttlefish: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Acanthosepion_pharaonis.jpg/960px-Acanthosepion_pharaonis.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Acanthosepion_pharaonis.jpg/250px-Acanthosepion_pharaonis.jpg",
    w: 960,
    h: 783,
    alt: "Cuttlefish, a live pharaoh cuttlefish (Acanthosepion pharaonis), top view",
    author: "portioid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Acanthosepion_pharaonis.jpg",
    source: "Wikimedia Commons",
    note: "Pharaoh cuttlefish (Acanthosepion pharaonis)"
  },
  'bluespotted-ribbontail-ray': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Raya_de_arrecife_%28Taeniura_lymma%29%2C_mar_Rojo%2C_Egipto%2C_2023_%28cropped%29.jpg/960px-Raya_de_arrecife_%28Taeniura_lymma%29%2C_mar_Rojo%2C_Egipto%2C_2023_%28cropped%29.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Raya_de_arrecife_%28Taeniura_lymma%29%2C_mar_Rojo%2C_Egipto%2C_2023_%28cropped%29.jpg/250px-Raya_de_arrecife_%28Taeniura_lymma%29%2C_mar_Rojo%2C_Egipto%2C_2023_%28cropped%29.jpg",
    w: 960,
    h: 512,
    alt: "Bluespotted ribbontail ray, live ray on the sand, top view",
    author: "Diego Delso",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Raya_de_arrecife_(Taeniura_lymma),_mar_Rojo,_Egipto,_2023_(cropped).jpg",
    source: "Wikimedia Commons"
  },
  'bluespotted-maskray': {
    src: "https://inaturalist-open-data.s3.amazonaws.com/photos/313188141/medium.jpg",
    thumb: "https://inaturalist-open-data.s3.amazonaws.com/photos/313188141/small.jpg",
    w: 500,
    h: 375,
    alt: "Bluespotted maskray, live ray on the sand, top view",
    author: "Pauline Walsh Jacobson",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://www.inaturalist.org/observations/179853264",
    source: "iNaturalist"
  },
  'whitespotted-whipray': {
    src: "https://inaturalist-open-data.s3.amazonaws.com/photos/433976189/medium.jpeg",
    thumb: "https://inaturalist-open-data.s3.amazonaws.com/photos/433976189/small.jpeg",
    w: 281,
    h: 500,
    alt: "Whitespotted whipray, market catch, top view: white spots on the brown disc and a long banded whip tail",
    author: "Ashwit Shetty",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://www.inaturalist.org/observations/243381041",
    source: "iNaturalist",
    note: "market catch, snout under another ray"
  },
  'broad-cowtail-ray': {
    src: "https://inaturalist-open-data.s3.amazonaws.com/photos/263515053/medium.jpeg",
    thumb: "https://inaturalist-open-data.s3.amazonaws.com/photos/263515053/small.jpeg",
    w: 500,
    h: 376,
    alt: "Broad cowtail ray, live ray in shallow water, top view",
    author: "stekkelpak (iNaturalist user)",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://www.inaturalist.org/observations/152634219",
    source: "iNaturalist"
  },
  'reticulate-whipray': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Reticulate_Whipray_Himantura_uarnak_01.jpg/960px-Reticulate_Whipray_Himantura_uarnak_01.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Reticulate_Whipray_Himantura_uarnak_01.jpg/250px-Reticulate_Whipray_Himantura_uarnak_01.jpg",
    w: 960,
    h: 1275,
    alt: "Reticulate whipray, fresh specimen at a fish market, top view",
    author: "Dr. Raju Kasambe",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Reticulate_Whipray_Himantura_uarnak_01.jpg",
    source: "Wikimedia Commons",
    note: "fish market"
  },
  'ocellated-eagle-ray': {
    src: "https://inaturalist-open-data.s3.amazonaws.com/photos/19065347/medium.jpg",
    thumb: "https://inaturalist-open-data.s3.amazonaws.com/photos/19065347/small.jpg",
    w: 500,
    h: 375,
    alt: "Ocellated eagle ray, live ray swimming, top view",
    author: "Ewout Knoester",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://www.inaturalist.org/observations/13088235",
    source: "iNaturalist"
  },
  'giant-guitarfish': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Glaucostegus_typus.jpg/500px-Glaucostegus_typus.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Glaucostegus_typus.jpg/250px-Glaucostegus_typus.jpg",
    w: 500,
    h: 334,
    alt: "Giant guitarfish, live fish over rocks, side view",
    author: "Anne Hoggett",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Glaucostegus_typus.jpg",
    source: "Wikimedia Commons"
  },
  'bottlenose-wedgefish': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Rhynchobatus_australiae_5463280.jpg/960px-Rhynchobatus_australiae_5463280.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Rhynchobatus_australiae_5463280.jpg/250px-Rhynchobatus_australiae_5463280.jpg",
    w: 960,
    h: 662,
    alt: "Bottlenose wedgefish, live fish over sand, top view",
    author: "Geoff Shuetrim",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Rhynchobatus_australiae_5463280.jpg",
    source: "Wikimedia Commons"
  },
  'blacktip-reef-shark': {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Blacktip_reef_shark_%28Carcharhinus_melanopterus%29_Moorea.jpg/960px-Blacktip_reef_shark_%28Carcharhinus_melanopterus%29_Moorea.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Blacktip_reef_shark_%28Carcharhinus_melanopterus%29_Moorea.jpg/250px-Blacktip_reef_shark_%28Carcharhinus_melanopterus%29_Moorea.jpg",
    w: 960,
    h: 640,
    alt: "Blacktip reef shark, live shark at the surface, side view",
    author: "Charles J. Sharp",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Blacktip_reef_shark_(Carcharhinus_melanopterus)_Moorea.jpg",
    source: "Wikimedia Commons"
  },
};
