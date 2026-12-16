// Real-life photos for the Fish tab (PLAN-PHOTOS CP8p). Hotlinked from the source, never copied into the repo.
// Generated from the Wikimedia Commons API (author/licence/size are API data, not typed by hand); ID checks in
// .agent/PHOTOS.md. `null` = no verified photo yet. Imported only from views/fish.ts (lazy fish chunk).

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
  kerapu: {
    src: "https://upload.wikimedia.org/wikipedia/commons/6/61/Epinephelus_coioides_Thailand.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Epinephelus_coioides_Thailand.jpg/250px-Epinephelus_coioides_Thailand.jpg",
    w: 640,
    h: 480,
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
  'kakap-merah': {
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
  jenahak: {
    src: "https://upload.wikimedia.org/wikipedia/commons/a/a4/LutjanusJohniiRLS.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/LutjanusJohniiRLS.jpg/250px-LutjanusJohniiRLS.jpg",
    w: 950,
    h: 633,
    alt: "Golden snapper, live fish underwater, side view",
    author: "Rick Stuart-Smith / Reef Life Survey",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:LutjanusJohniiRLS.jpg",
    source: "Wikimedia Commons"
  },
  'kakap-bakau': {
    src: "https://upload.wikimedia.org/wikipedia/commons/d/d6/Lutjanus_argentimaculatus_Taiwan.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Lutjanus_argentimaculatus_Taiwan.png/250px-Lutjanus_argentimaculatus_Taiwan.png",
    w: 937,
    h: 470,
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
  kerisi: {
    src: "https://upload.wikimedia.org/wikipedia/commons/3/3e/Nemipterus_japonicus_Pakistan.png",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Nemipterus_japonicus_Pakistan.png/250px-Nemipterus_japonicus_Pakistan.png",
    w: 600,
    h: 284,
    alt: "Japanese threadfin bream, fresh specimen, side view",
    author: "Hamid Badar Osmany",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nemipterus_japonicus_Pakistan.png",
    source: "Wikimedia Commons"
  },
  whiptail: {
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
    src: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Siganus_canaliculatus%2C_Kampuan.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Siganus_canaliculatus%2C_Kampuan.jpg/250px-Siganus_canaliculatus%2C_Kampuan.jpg",
    w: 640,
    h: 489,
    alt: "White-spotted rabbitfish, fresh market fish, side view",
    author: "Sahat Ratmuangkhwang",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siganus_canaliculatus,_Kampuan.jpg",
    source: "Wikimedia Commons"
  },
  bulus: {
    src: "https://upload.wikimedia.org/wikipedia/commons/f/fd/Sillago_sihama_Thailand.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Sillago_sihama_Thailand.jpg/250px-Sillago_sihama_Thailand.jpg",
    w: 640,
    h: 480,
    alt: "Silver sillago, fresh specimen, side view",
    author: "Sahat Ratmuangkhwang",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sillago_sihama_Thailand.jpg",
    source: "Wikimedia Commons"
  },
  talang: {
    src: "https://upload.wikimedia.org/wikipedia/commons/7/72/Scomberoides_commersonnianus.jpg",
    thumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Scomberoides_commersonnianus.jpg/250px-Scomberoides_commersonnianus.jpg",
    w: 640,
    h: 480,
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
  kuwe: {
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
  'alu-alu': {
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
};
