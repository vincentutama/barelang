# Design notes and assumptions

Decisions behind the numbers and the layout of [Barelang Rig Designer](../README.md). The physics is an estimate:
read these before relying on a value.

## Physics and checks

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

