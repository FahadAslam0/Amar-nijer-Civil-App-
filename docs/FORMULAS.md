# V1 formula list

Every formula below is implemented once in a shared engine. The
mockup and the Android app call the same specification, and the
worked examples are the test cases for both. All assumptions are
editable in the app, globally in Settings and per calculation.
Exact quantities only, no purchase rounding. Wastage percentage is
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
Inputs: diameter, length, Nos, wastage %.
- Weight = d^2 / 162 x length in metres x Nos, kg and ton.

Example: 16 mm, 40 ft total length = **19.27 kg**.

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

### Wall
Inputs: length, height, thickness, Nos.
Work options reuse Quick Work formulas with the wall geometry:
brickwork (deduction area manual), plaster with 1 side / 2 sides
selector (area = L x H x sides). The same plaster face selector
applies to shear walls, columns and beams as described under
Plaster.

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
- Tiles: net tiles = area / tile area, wastage manual, boxes
  exact. Bedding mortar by thickness and ratio, grout editable
  kg per 100 sft, skirting by running ft.
