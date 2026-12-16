// Gear checklist (spec §9). In the entry: the store validates brd:gear:v1 against these ids.

export interface ChecklistCategory {
  id: string;
  title: string;
  items: { id: string; label: string }[];
}

export const CHECKLIST: readonly ChecklistCategory[] = [
  {
    id: 'fishing',
    title: 'Fishing gear',
    items: [
      { id: 'fishing-jig-rod', label: 'Jigging rod + reel' },
      { id: 'fishing-bottom-rod', label: 'Bottom rod + reel' },
      { id: 'fishing-jig-box', label: 'Jig box' },
      { id: 'fishing-leaders', label: 'Leader spools (20/40/60 lb + wire)' },
      { id: 'fishing-terminal', label: 'Terminal tackle (circle hooks, swivels, 3–8 oz sinkers, sabiki)' },
      { id: 'fishing-tools', label: 'Tools (pliers, braid scissors, lip grip, landing net)' },
    ],
  },
  {
    id: 'bait',
    title: 'Bait & catch',
    items: [
      { id: 'bait-udang', label: 'Live udang with an aerator' },
      { id: 'bait-frozen', label: 'Frozen sotong and selar' },
      { id: 'bait-knife', label: 'Knife + cutting board' },
      { id: 'bait-cooler', label: '50 L fish cooler with ice slurry' },
      { id: 'bait-ikejime', label: 'Ikejime spike' },
      { id: 'bait-bags', label: 'Zip bags + rags' },
    ],
  },
  {
    id: 'bbq',
    title: 'BBQ',
    items: [
      { id: 'bbq-grill', label: 'Portable grill (charcoal on the beach, gas burner on board)' },
      { id: 'bbq-charcoal', label: 'Coconut-shell charcoal + fire starter' },
      { id: 'bbq-tools', label: 'Tongs, fish basket, foil' },
      { id: 'bbq-seasoning', label: 'Seasoning (lime, garlic, salt, kecap manis, sambal)' },
      { id: 'bbq-rice', label: 'Rice + plates' },
      { id: 'bbq-extinguisher', label: 'Fire extinguisher or water bucket beside the grill' },
    ],
  },
  {
    id: 'drinks',
    title: 'Beer & drinks',
    items: [
      { id: 'drinks-cooler', label: '40 L drinks cooler' },
      { id: 'drinks-ice', label: 'Ice (about 2 bags per cooler)' },
      { id: 'drinks-beer', label: 'Beer (4–6 cans per drinker)' },
      { id: 'drinks-water', label: 'Drinking water (3 L per person minimum)' },
      { id: 'drinks-isotonic', label: 'Isotonic or coconut water' },
      { id: 'drinks-opener', label: 'Opener + trash bags' },
    ],
  },
  {
    id: 'safety',
    title: 'Sun & safety',
    items: [
      { id: 'safety-lifejackets', label: 'Life jackets for everyone' },
      { id: 'safety-sun', label: 'SPF 50, hat, buff, UPF shirt' },
      { id: 'safety-sunglasses', label: 'Polarised sunglasses' },
      { id: 'safety-rain', label: 'Rain jacket' },
      { id: 'safety-firstaid', label: 'First aid kit (antiseptic, seasick pills, hook-out tool)' },
      { id: 'safety-phone', label: 'Phone in a dry bag + power bank + torch' },
    ],
  },
  {
    id: 'comfort',
    title: 'Food & comfort',
    items: [
      { id: 'comfort-meals', label: 'Breakfast + lunch' },
      { id: 'comfort-snacks', label: 'Snacks' },
      { id: 'comfort-towel', label: 'Towel + dry clothes' },
      { id: 'comfort-repellent', label: 'Insect repellent' },
      { id: 'comfort-toilet', label: 'Toilet paper + wet wipes' },
      { id: 'comfort-cash', label: 'Cash (fuel, ice, parking, boatman tip)' },
    ],
  },
];
