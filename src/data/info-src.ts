// Source links shared by the per-species info modules (data/info/*.ts, CP9e E1).
export const W = (page: string, label: string) => ({ label: `Wikipedia: ${label}`, url: `https://en.wikipedia.org/wiki/${page}` });
export const TAF = (path: string, label: string) => ({ label: `talkaboutfish.com: ${label}`, url: `https://www.talkaboutfish.com/${path}/` });
export const FB = (sci: string) => ({ label: `FishBase: ${sci}`, url: `https://www.fishbase.se/summary/${sci.replace(' ', '-')}.html` });
export const SLB = (sci: string) => ({ label: `SeaLifeBase: ${sci}`, url: `https://www.sealifebase.se/summary/${sci.replace(' ', '-')}.html` });
export const EJS = {
  label: 'Ng et al. 2015, Fishes of the Eastern Johor Strait',
  url: 'https://www.science.nus.edu.sg/wp-content/uploads/sites/11/2024/05/S31rbz303-337.pdf',
};
export const CREEL = {
  label: 'Sjafrie 2011, CREEL catch monitoring (COREMAP II–LIPI), Batam/Bintan/Lingga/Natuna',
  url: 'https://www.slideshare.net/slideshow/pemantauan-creel-indonesiabarat10/25395093',
};
export const SQUID_SEASON = [
  { label: 'Squid season, Bangka (JPSP)', url: 'https://journal.ipb.ac.id/index.php/jpsp/article/view/17542/12580' },
  { label: 'Squid season, Karimata Strait (Aquatropica)', url: 'https://journal.ubb.ac.id/index.php/aquatropica/article/download/1682/1162' },
];
export const RED = 'red-fishes-basses-congers-etc';
export const JACKS = 'jacks-mullets-sauries-etc';
