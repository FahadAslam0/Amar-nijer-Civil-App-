# V1 formula list

Every formula below is implemented once in a shared engine. The
mockup and the Android app call the same specification, and the
worked examples are the test cases for both. All assumptions are
editable in the app, globally in Settings and per calculation.
Exact quantities are always shown; where the market sells a whole
unit (cement bags, bricks, sheets, boxes) a buy quantity rounded up
is shown beside the exact quantity. Wastage percentage is
entered manually per calculation and applied last, shown separately
from the net quantity.

## Constants and conversions (editable where marked)

- 1 ft = 304.8 mm, 1 inch = 25.4 mm
- 1 cft = 0.0283168 m3, 1 sft = 0.092903 m2
- Cement bag = 50 kg = 1.25 cft *(editable)*
- Concrete dry-volume factor = 1.54 *(editable)*
- Mortar/plaster dry-volume factor = 1.33 *(editable)*
- Steel unit weight = d^2 / 162 kg per metre, d in mm
- Brick = 9.5 x 4.5 x 2.75 inch, mortar joint 0.5 inch *(editable)*
- Cover: footing 3 in, column/beam 1.5 in, slab 0.75 in *(editable)*
- Lap length = 50d where enabled *(editable)*
- Tie/stirrup hook allowance = 10d per hook, 2 hooks *(editable)*

## Quick Work

Implemented 20 Dec 2026 as one mockup page, `mockup/quick.html`,
with calculator chips switching panels and hash links from the home
sheet (`quick.html#volume`, `#area`, `#plaster`, `#brickwork`,
`#concrete`, `#mortar`, `#steel`). Standing UI rules apply: result
visible highlighted in the blue box, detailed steps behind a
Show calculation toggle, maximum two decimal places, inch/ft and
mm/m unit toggle, custom editable ratios, buy quantity beside exact
quantity where a market unit exists.

Defaults: Volume 10 x 5 x 1.5 ft x 1 Nos = **75.00 cft (2.12 m3)**.
Surface Area 10 x 10 ft x 1 side = **100.00 sft (9.29 m2)**.
Plaster, Brickwork, Concrete Mix and Steel defaults are the worked
examples below. Mortar default 10 cft wet, 1:4, dry factor 1.33 =
cement **2.13 bags (buy 3)**, sand **10.64 cft**.

### Volume
Shapes: rectangular (L x B x H), cylinder (pi r^2 h),
triangular prism (0.5 x base x height x length),
trapezoidal prism ((a + b) / 2 x height x length).
Output cft and m3, multiplied by Nos.

### Surface area
Rectangle (L x H), room walls (2(L + B) x H), floor/ceiling (L x B),
cylinder side (2 pi r h). Manual deduction area field.
Output sft and m2, multiplied by Nos/sides.

### Concrete mix
Inputs: wet volume, ratio 1 : s : a, dry factor, wastage %.
- Dry volume = wet x dry factor
- Cement volume = dry x 1 / (1 + s + a); bags = cement cft / 1.25
- Sand = dry x s / (1 + s + a) cft
- Aggregate = dry x a / (1 + s + a) cft

Example: 100 cft wet, 1:2:4. Dry = 154 cft.
Cement 22 cft = **17.6 bags**, sand **44 cft**, aggregate **88 cft**.

### Mortar
Inputs: wet volume (or area x thickness), ratio 1 : s, dry factor.
- Dry volume = wet x dry factor
- Cement bags = dry / (1 + s) / 1.25
- Sand = dry x s / (1 + s) cft

### Plaster
Inputs: surface area, thickness, ratio, sides/faces, wastage %.
Sides are always selectable, one side or both sides, never assumed.
- Wet volume = area x thickness x sides
- Then the mortar formula above.

Inside an element, plaster area comes from the element geometry and
the user selects which faces are plastered; selected faces are
highlighted on the diagram:
- Wall / shear wall: 1 side or 2 sides, area = L x H x sides
- Column: any of 4 faces, area = sum of selected face widths x height
- Beam: left, right and bottom faces selectable
- Slab: underside (ceiling) 1 side
Quick Work plaster takes area directly with a 1 side / 2 sides /
custom multiplier selector.

Example: 100 sft, 12 mm, 1:4, one side.
Wet 3.94 cft, dry 5.24 cft, cement **0.84 bags**, sand **4.19 cft**.
Both sides: area 200 sft, cement **1.68 bags**, sand **8.38 cft**.

### Brickwork
Inputs: length, height, wall thickness, deduction area (manual),
mortar ratio (default 5 in wall 1:4, 10 in wall 1:6), wastage %.
- Wall volume = (L x H - deduction) x thickness
- Brick with mortar volume = (9.5 + joint) x (4.5 + joint) x
  (2.75 + joint) cubic inch, converted to cft
- Bricks = wall volume / brick-with-mortar volume
- Wet mortar = wall volume - bricks x actual brick volume
- Cement and sand from the mortar formula.

Example: 10 ft x 10 ft, 10 in wall, 1:6, no deduction.
Wall volume 83.33 cft, bricks **886**, wet mortar 23.04 cft,
cement **3.50 bags**, sand **26.27 cft** (before wastage).
Note: site thumb rule is about 1,000 bricks per 100 sft of 10 in
wall. The app sticks to precise mathematics and shows the net
886; adding about 13% wastage/breakage manually reaches the thumb
rule. Wastage stays a manual input, shown separately.

### Steel weight
Inputs: diameter chips 6-32 mm, bar length, Nos or spacing mode,
wastage %. Unit weight d^2 / 162 kg/m is shown in the result box.
- Direct mode: Weight = d^2 / 162 x bar length in metres x Nos,
  kg and ton.
- Spacing mode: bar count =
  floor((member length - 2 x cover) / spacing) + 1, then the same
  weight formula with the counted Nos.

Example: 16 mm, 10 ft bars x 4 Nos (40 ft total) = **19.27 kg**.
Spacing check: 10 ft member, 6 in c/c, 1.5 in cover =
floor(117 / 6) + 1 = **20 bars**.

## Elements

Common: dimensions entered once, Nos multiplier, per-member and
total results, live diagram, formula steps shown. Reinforcement is
entered from the drawing; the app never designs or suggests bars.
Bar count from spacing: floor((length - 2 x cover) / spacing) + 1.
Tie/stirrup count: ceil(length / spacing) + 1.

### Footing (rectangular pad)
Inputs: L, B, depth, Nos, cover, steel each way (dia + spacing
or dia + Nos), hook allowance on/off, concrete ratio.
- Concrete = L x B x depth per footing
- Bar length = member length - 2 x cover (+ hooks if enabled)
- Steel by the steel weight formula, each direction separately.

Example: 5 ft x 5 ft x 1.5 ft, 6 Nos.
Concrete 37.5 cft each, **225 cft total**.

### Column
Inputs: section b x d, height, Nos, cover, main bars (dia + Nos),
tie dia + spacing, lap on/off, concrete ratio.
- Concrete = b x d x height
- Main steel length = height (+ lap 50d if enabled) x Nos of bars
- Tie length each = 2[(b - 2 cover) + (d - 2 cover)] + 2 hooks
- Tie count from spacing over the height.

Example: 12 x 12 in, 10 ft high, 4-16 mm main, 8 mm ties @ 6 in c/c,
cover 1.5 in, no lap. Concrete **10 cft**, main steel **19.27 kg**,
21 ties, tie steel **8.91 kg**, total steel **28.18 kg**.

### Beam
Inputs: length, width, depth, Nos, cover, top bars, bottom bars,
extra bars (each dia + Nos), stirrup dia + spacing, concrete ratio,
option: depth measured below slab (slab overlap excluded by user).
- Concrete = length x width x depth
- Bar length = length - 2 x cover (+ lap/anchorage allowance field)
- Stirrup length and count as column ties.

### Slab
Inputs: L, B, thickness, Nos, cover, main steel (dia + spacing,
direction selectable), distribution steel (dia + spacing),
concrete ratio.
- Concrete = L x B x thickness
- Bar counts from spacing across the opposite dimension,
  bar length = span - 2 x cover.

Example: 12 ft x 10 ft, 5 in thick, main 10 mm @ 6 in c/c,
distribution 8 mm @ 8 in c/c, cover 0.75 in.
Concrete **50 cft**, main 20 bars, **44.69 kg**,
distribution 18 bars, **21.40 kg**.

### Stair
Inputs: floor height, tread, riser, width, waist thickness,
main steel (dia + spacing), distribution steel (dia + spacing),
concrete ratio.
- Steps = ceil(floor height / riser); going = (steps - 1) x tread
- Inclined length = sqrt(floor height^2 + going^2)
- Waist concrete = inclined length x width x waist thickness
- Step concrete = 0.5 x tread x riser x width x steps
- Steel along inclined length and across width, counts from spacing.

### Wall (EL-06)
Inputs: length, height, thickness (5 in / 10 in / custom), Nos,
openings deduction area (manual), brick size, mortar joint,
mortar ratio (default 5 in wall 1:4, 10 in wall 1:6, custom
editable), plaster faces (2 / 1 / none), plaster thickness
(default 12 mm), plaster ratio (default 1:4, custom editable),
manual wastage %.
- Net area = L x H - openings
- Wall volume = net area x thickness
- Bricks by module volume: wall volume /
  ((brick length + joint) x (brick width + joint) x
  (brick height + joint)), with bricks per sft also shown
- Wet mortar = wall volume - bricks x solid brick volume;
  dry mortar = wet x 1.33; cement bags and sand from ratio
- Plaster area = net area x selected faces; cement and sand
  from area x thickness x 1.33 and ratio
- Per-wall net results and Nos totals shown; manual wastage
  applied to bricks and cement/sand materials in totals
- Diagram: elevation with brick courses and proportional
  opening, plus plan showing thickness and highlighted
  plaster faces

Example: 10 ft x 10 ft, 10 in wall, no openings, 1 Nos,
plaster 2 faces. Net area **100 sft**, wall volume
**83.33 cft**, bricks **886.15 Nos (about 886)**,
**8.86 bricks/sft**, wet mortar **23.04 cft**, mortar
cement **3.50 bags**, mortar sand **26.27 cft**, plaster
area **200 sft** (before wastage).

## Units, custom ratios, constants database

- Unit toggle at the top of every calculator: Inch/ft or mm/m.
  Switching converts the entered values, labels and diagram; the
  calculation itself never changes. Bar diameters stay in mm.
- Ratios: preset dropdown plus Custom ratio with editable parts
  (e.g. 1 : 1.25 : 2.5) for concrete and plaster/mortar, since
  design criteria vary.
- Results appear at the bottom of each input section (concrete,
  steel, plaster) and again in the highlighted summary.
- Planned: a Materials & Constants database, managed like names in
  a list, where the user adds his own materials (cement, water,
  sand types, aggregates), ratios and constant values once and
  picks them as chips in calculators. Presets ship as starting
  entries, all editable.

## Editable assumptions summary

Global defaults, overridable per calculation: cement bag volume,
concrete and mortar dry factors, brick size, mortar joint, default
ratios, cover per element, lap multiplier, hook allowance, wastage %.
Changing a default never changes past saved calculations unless the
user recalculates.

## Types and shapes (19 Dec 2026)

One element screen with type/shape chips, shared engine:
- Footing: Isolated pad, Sloped/trapezoidal (flat bottom block +
  frustum: h/3 x (A1 + A2 + sqrt(A1 x A2))), Strip, Raft/Mat
  (bottom + top mesh both ways). Combined and pile cap later.
- Column: Rectangular, Round (diameter, bars on circle, tie length
  = pi x (D - 2 cover) + hooks, plaster full/half/none of
  circumference). L/T shapes later.
- Beam extra top bars at supports: Nos per end x ends (both/one/
  none) x length L/3 each by default, divisor editable.

## Finishing, area-based (19 Dec 2026)

Finishing is estimated by area in sft, not per element.
- Paint: qty = area x coats / coverage. Coverage defaults are
  manufacturer datasheet midpoints from BD brand catalogs
  (docs/research/paint-brands-bd.md), editable; earlier generic
  defaults (putty 12, emulsion 100, primer 120) were wrong and
  replaced 19 Dec 2026.
- Paint guided wizard (mockup/paint.html, FN-01): four questions
  (surface: interior/exterior/ceiling/wood/metal; condition:
  new plaster / repaint / damp, or new bare / old painted for
  wood-metal; finish level by surface; area sft with
  length x height x sides - deduction helper). The wizard
  generates the material sequence in work order; each row has
  editable coverage, coats and rate, a blue calculation box and
  a link to the Materials Database type.
  - Cost per coating row = area x coats x material rate, where
    rate is taka per sft per coat, MATERIAL ONLY, labour/
    application not included (reference brand from database
    research, other brands in tier within about +/-10%):
    putty 2.02, distemper 1.12, plastic/economy 2.43,
    standard emulsion 2.91, luxury emulsion 4.45,
    weathercoat 2.73, enamel 3.10. Each row shows its basis:
    reference product, pack price, coverage range, source/date.
    Primer, elastomeric and waterproofing prices were not found
    in research: quantity shown, rate left empty for the user,
    excluded from total until a rate is entered. Implied price
    per litre/kg = rate x coverage, shown in the blue box.
  - Coverage defaults (sft/unit/coat, datasheet midpoints):
    wall putty 42.50 kg (Berger Robbialac 35-50, taka 2,148/25kg
    Sindabad checked 19 Dec 2026), primer/sealer 165 (typical
    published 130-200), distemper 125 (115-135, SPD taka
    2,500/18L stale 2024), plastic/economy 140 (130-150,
    Robbialac Acrylic Plastic taka 1,240/3.64L), standard
    emulsion 152.50 (140-165, Easy Clean taka 8,000/18L stale
    2024), luxury emulsion 155 (150-160, Luxury Silk taka
    2,510/3.64L out of stock), weathercoat 152.50 (140-165,
    WeatherCoat Smooth taka 7,500/18L stale 2024), enamel
    147.50 (135-160, Robbialac Synthetic about taka
    1,595-1,710/3.64L), elastomeric 45, waterproofing 20
    (3 coats). Paint coats default 2, primer 1, putty 2.
  - Sequences: new wall = prep, putty, sandpaper, primer, paint.
    Repaint = prep, putty off by default (toggle), primer
    optional (toggle, off by default), paint. Damp = warning to
    fix source first, waterproofing, then new-wall sequence.
    Wood/metal = sandpaper, wood/metal primer, dent putty note,
    enamel x2. Every row toggleable.
  - Accessories: consumables scale with area, editable
    assumptions: sandpaper 1 sheet/50 sft at taka 49/sheet
    (covers both sanding stages; sequence sandpaper rows are
    step notes to avoid double counting), masking tape
    1 roll/250 sft at taka 50/roll, drop sheet 1 pc/200 sft,
    price not in database. Tool kit basket (brushes, roller,
    tray, bucket) taka 2,300 toggleable; ladder excluded as
    equipment. Wastage % manual, applied to coating quantity
    and cost, shown separately.
  - Summary: known-rate material subtotal, accessories + tool
    kit, total known cost, cost per sft, +/-10% brand band,
    explicit list of rows excluded for missing rate, and note
    that labour/application is not included.
  - Worked example (corrected coverage): 1,000 sft interior,
    new plaster, standard emulsion, wastage 0: putty
    1,000x2/42.50 = 47.06 kg / taka 4,040.00; primer
    1,000/165 = 6.06 L excluded (no rate); paint
    1,000x2/152.50 = 13.11 L / taka 5,820.00; sandpaper
    20 sheets / taka 980.00; tape 4 rolls / taka 200.00;
    drop sheets 5 pcs excluded; tool kit taka 2,300.00.
    Total known taka 13,340.00 = taka 13.34/sft material +
    accessories, band taka 12,006.00 to 14,674.00, labour
    excluded. Cost unchanged from earlier example because
    material rate is per sft/coat; quantities corrected down
    (putty 166.67 -> 47.06 kg, paint 20.00 -> 13.11 L).
- Tiles guided wizard (mockup/tiles.html, FN-02, 19 Dec 2026):
  estimation is area (sft) based; the main distinction is tile
  TYPE and price. Four questions: where (floor / wall / bathroom
  floor+wall / outdoor-parking), type (options depend on where,
  each with plain why + where-used explanation: ceramic wall,
  ceramic floor, bathroom anti-skid, porcelain/homogeneous,
  glazed vitrified GVT, double-charge, rustic, parking/pavement,
  mosaic sheet, mosaic-look printed ceramic), size (depends on
  type: wall 8x12, 12x18, 12x24; floor 12x12, 16x16, 24x24,
  32x32, 24x48), area sft with length x width helper and manual
  wastage % (default 10).
  - Price: prominent editable "Your price (enter shop rate)"
    taka/sft field, MATERIAL ONLY, no labour. Low/mid/upper band
    buttons only pre-fill a starting suggestion from dealer
    listings (docs/research/tile-brands-bd.md, checked
    19 Dec 2026; brands publish no price list). Real shop rates
    to be entered manually later (user has a friend in a tile
    store). Mid suggestions: ceramic wall 8x12 taka 50,
    12x18 75, 12x24 90; ceramic floor 12x12 70, 16x16 85,
    24x24 95 (band 78-120); anti-skid 85; homogeneous 24x24 105;
    GVT 140; double-charge 125; large format 32x32 160,
    24x48 220; rustic 120; parking 60; mosaic sheet 200;
    mosaic-look 90. Full low/upper bands in research s9.
  - Quantity: purchased area = area x (1 + wastage). Tiles pcs
    exact = purchased area / one-tile sft (nominal geometry).
    Boxes exact = purchased area / sft-per-box; ceil shown as
    boxes to buy. Packing known only for 24x24 (4 pc,
    15.50 sft/box, 60x60 cm metric; pcs use nominal 4.00 sft).
    Other sizes: sft/box is an editable assumption flagged in
    the UI, confirm with dealer. Tile cost = purchased area x
    your price, i.e. charged on purchased area including
    wastage, stated in the blue box.
  - Bedding choice: cement-sand mortar (thickness default
    0.75 in floor, ratio default 1:4 custom; wet vol =
    area x thickness/12 cft, dry = wet x 1.33, cement bags =
    dry x c/(c+s) / 1.25, sand cft = dry x s/(c+s); cement
    taka/bag and sand taka/cft rates empty/editable, excluded
    from total until entered) OR tile adhesive (25 kg bag
    taka 675 mid editable, coverage 32.50 sft/bag at 6 mm
    editable; bags exact = area/coverage, ceil shown).
  - Work sequence (user site practice, shown in wizard):
    1 fit tiles with joints left empty, 2 clean all tiles
    with Vixol, 3 sandpaper surface/edges, 4 wipe off
    cleaning agent and dust with gauze cloth, 5 tiles
    putting in the joints. Cleaning rows appear in this
    order before the putting row.
  - Spacers: pcs/sft editable assumption (default 0.50) at
    taka 0.70/pc. Cleaning agent Vixol: litres = area /
    coverage, default 1 L per 100 sft editable assumption to
    verify, at taka 140/L editable (retail Vixol 1000 ml
    taka 140-150, Rokomari/BosheBoshe checked 19 Dec 2026;
    trade wholesale about taka 60-70/L); acidic, never on
    marble/natural stone. Sandpaper: sheets = area /
    coverage, default 1 sheet per 50 sft editable assumption
    at taka 49/sheet, after Vixol cleaning. Gauze cloth
    (cleaning wipe): pcs = area / coverage, default 1 pc per
    50 sft editable assumption flagged to verify; price field
    empty/editable (not in database, excluded from total
    until entered, no invented rate); wipes off Vixol and
    dust after sandpaper, before putting. All rows
    toggleable.
  - Tiles putting (joint filler; site name "tiles putting",
    also heard as tiles pudding, technical name grout): cement
    putting default taka 70/kg editable (trade wholesale
    indication taka 40-70/kg, BD tile-mistri trade posts Oct
    2026; retail cement grout taka 300-350/kg noted as
    alternative) or epoxy putting (taka 1,250/kg); consumption
    kg/sft editable assumption, cement default 0.05 flagged as
    assumption, epoxy 0.012 from 70-100 sft/kg on 24x24.
    Skirting optional
    running ft,
    height default 4 in; material rate/rft derived =
    your tile price x height/12 (= price/3 at 4 in, cut from
    floor tile, before cutting/labour).
  - Summary: per-row qty + cost, total known cost, cost per
    sft, your price vs suggestion band, rows excluded for
    missing rate, material-only note (fixing labour, cutting,
    transport excluded). Blue calculation box per section,
    highlighted results, max 2 decimals, material names link
    to materials.html.
  - Worked example: 100 sft floor, ceramic 24x24, your price
    taka 95 (mid suggestion), wastage 10%: purchased area
    110.00 sft, tiles 27.50 pcs, boxes 7.10 exact (buy 8),
    tile cost taka 10,450.00. Bedding mortar 0.75 in, 1:4:
    wet 6.25 cft, dry 8.31 cft, cement 1.33 bags, sand
    6.65 cft, cost excluded (rates not entered). Spacers
    50.00 pcs / taka 35.00. Vixol 1.00 L / taka 140.00.
    Sandpaper 2.00 sheets / taka 98.00. Gauze cloth 2.00 pcs,
    cost excluded (price not entered). Cement tiles putting
    5.00 kg x taka 70 = taka 350.00. Skirting 0. Total known
    taka 11,073.00 = taka 110.73/sft, labour excluded, and
    excluding cement, sand and gauze cloth rates not entered.

### False ceiling wizard (FN-03, 20 Dec 2026)

Guided, type-first like paint/tiles. Q1 type with plain why/where:
gypsum board, PVC tile/panel (format choice: 2x2 ft tile or
decorative panel), mineral fibre grid, aluminium tile, WPC
fluted panel, wooden panel. Q2 area sft with length x width
helper, manual wastage % (default 5). Price: prominent editable
"Your price (enter shop rate)" taka/sft; low/mid/upper band
buttons only pre-fill a starting suggestion from
docs/research/ceiling-partition-bd.md (checked 20 Dec 2026).
Mid board suggestions, material only: gypsum 58 (band 55-85,
Partex sheet taka 1,850/32 sft), PVC tile 33 (30.38-36.25,
stale crawl, re-verify), PVC decorative panel 60
(56.40-62.67), aluminium 690 supply only (single source),
WPC fluted 266 (189-400). Mineral fibre board-only price NOT
FOUND: band 120-160, mid 140, is INSTALLED grid system rate,
labelled, framing off by default to avoid double counting.
Wooden board-only NOT FOUND: band 250-1,000, mid 550, INSTALLED
only, labelled, framing off by default.
  - Quantity: purchased area = area x (1 + wastage). Pieces
    exact = purchased area / sft per piece (gypsum sheet
    8x4 = 32.00, PVC tile 2x2 = 4.00, PVC panel 9 ft x 10 in
    = 7.50, mineral tile 4.00, aluminium 600x600 = 3.88,
    WPC panel 9.50 editable assumption, wooden per sft);
    ceil shown as buy quantity. Board cost = purchased area x
    your price.
  - Framing row rate taka/sft of ceiling, toggleable: gypsum
    GI furring default 11, derived 8.77-12.96 from piece
    prices assuming 10 ft piece at 400 mm centres, flagged
    assumption (piece length unconfirmed; main channel/wall
    angle NOT FOUND). Mineral T-grid 45 indicative
    supplier-unconfirmed, off by default. PVC, aluminium,
    WPC, wooden framing rates empty (NOT FOUND), excluded
    until entered.
  - Joint tape/putty row, gypsum only: default taka 2.73/sft
    (tape derived 2.00-3.46/sft of board face; jointing
    compound BD price NOT FOUND, add into rate if bought).
  - Screws/hangers/anchors row: rate empty (NOT FOUND),
    excluded until entered.
  - Finishing paint toggle (default on for gypsum, off for
    prefinished types): primer qty = area/165 L, rate per sft
    empty (price not in database); emulsion qty =
    area x 2/152.50 L, cost = area x 2 x taka 2.91/sft/coat
    editable (Berger Easy Clean reference, same as paint).
  - Insulation toggle: glasswool taka 17/sft mid editable
    (14.23 at 25 mm to 20.39 at 50 mm foil; rockwool 50 mm
    73.33), default off.
  - Summary: per-row qty + cost, total known, cost/sft, your
    price vs band, excluded rows, material-only note with
    installed/system exceptions labelled. Blue box per
    section, highlighted results, max 2 decimals.
  - Worked example: 200 sft gypsum, your price taka 58,
    wastage 5%: purchased 210.00 sft, sheets 6.56 (buy 7),
    board taka 12,180.00. Framing 200 x 11 = taka 2,200.00.
    Joint tape 200 x 2.73 = taka 546.00. Screws/hangers rate
    not entered, excluded. Paint: primer 1.21 L rate not
    entered, emulsion 2.62 L, taka 1,164.00. Insulation off.
    Total known taka 16,090.00 = taka 80.45/sft, labour
    excluded, excluding screws/hangers and primer rates.

### Partition wall wizard (FN-04, 20 Dec 2026)

Guided, type-first. Q1 type with plain why/where: gypsum both
faces, cement board both faces (thickness choice 6/8 mm), PVC
solid board, glass fixed/framed, glass frameless tempered.
Q2 length x height ft, door/window deduction sft, manual
wastage % (default 5). Net area = length x height - deduction;
purchased area = net x (1 + wastage). Price: prominent
editable shop-rate field taka/sft of partition; band buttons
pre-fill suggestion from ceiling-partition-bd.md. Mid
suggestions: gypsum both faces 116 (band 110-170, 2 x Partex
57.81; fire board both faces about 228), cement 6 mm both
faces 125, 8 mm 163 (EL Toro; Akij FiberCem NOT FOUND), PVC
solid 18 mm 164 (band 120-250, Akij board taka 5,250/32,
single board both faces finished), glass framed 365
(band 205-800 INSTALLED), glass frameless tempered 1,000
(band 800-1,200 INSTALLED).
  - Quantity: board sheets exact = purchased area x faces /
    32.00 sft per 8x4 sheet (faces = 2 gypsum/cement, 1 PVC
    solid); ceil shown as buy. Glass quantity = purchased
    sft. Main cost = purchased area x your price; gypsum/
    cement rate covers board on both faces, stated in UI.
  - Stud/track framing row for gypsum/cement: rate empty
    (per-piece price NOT FOUND), excluded until entered.
    Glass frame/fittings included in installed band; optional
    extra row off by default for glass-only pricing.
  - Insulation toggle: glasswool in cavity taka 17/sft mid
    editable, default off.
  - Finishing paint both faces toggle (default on for
    gypsum/cement): painted area = net area x 2; primer qty
    = painted/165 L, rate per sft per face empty; emulsion
    qty = painted x 2/152.50 L, cost = painted x 2 x
    taka 2.91/sft/coat editable.
  - Skirting optional: running ft x taka/rft, rate empty
    (NOT FOUND), default 0 rft, off.
  - Summary: per-row qty + cost, total known, cost per net
    sft, your price vs band, excluded rows; material-only
    note, glass installed exception, door/hardware not
    included (only deducted from area).
  - Worked example: 10 x 9 ft gypsum, deduction 21 sft,
    your price taka 116, wastage 5%: gross 90.00, net
    69.00 sft, purchased 72.45 sft, sheets 72.45 x 2/32 =
    4.53 (buy 5), board taka 8,404.20. Stud/track rate not
    entered, excluded. Insulation off. Paint both faces:
    painted 138.00 sft, primer 0.84 L rate not entered,
    emulsion 1.81 L, taka 803.16. Skirting 0. Total known
    taka 9,207.36 = taka 133.44/net sft, labour excluded,
    excluding stud/track and primer rates.
