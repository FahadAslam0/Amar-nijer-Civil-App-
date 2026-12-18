# V1 scope and engineering defaults

Agreed 18 December 2026.

## In V1

- Elements: Footing, Column, Beam, Slab, Stair, Wall
- Quick Work: volume, surface area, plaster, brickwork, concrete mix,
  mortar, steel weight
- Live parametric 2D section/plan diagrams with dimension labels,
  redrawn from the inputs
- Exact quantity outputs with step-by-step formula shown
- Number of members multiplier (per member and total)
- Manually set wastage percentage inside each calculation
- Material list (name, unit, price, note) ready for later costing;
  prices are not used in V1 calculations

## Not in V1

- BOQ, reports, contingency, costing totals
- Paint and tiles (data to be supplied later)
- Earthwork, shuttering/formwork
- Purchase rounding (exact quantities only)
- Structural design or reinforcement suggestion

## Engineering defaults (all editable in the app)

- Units: ft-inch and mm both; outputs in both systems
- Cement: 1 bag = 50 kg = 1.25 cft
- Brick: 9.5 x 4.5 x 2.75 inch, mortar joint 0.5 inch
- Brickwork mortar: 5 inch wall 1:4, 10 inch wall 1:6
- Plaster: by surface area only, thickness and ratio editable,
  no door/window deductions yet
- Concrete: nominal mix ratios, dry-volume factor 1.54,
  cement in bags, sand and aggregate in cft
- Materials: brick chips and stone chips; local sand and Sylhet sand
- Steel: unit weight d^2/162 kg per metre, diameters 6-32 mm
- Cover: footing 3 inch, column/beam 1.5 inch, slab 0.75 inch
- Lap length: 50d where needed

## Build order

1. Formula list in `docs/` approved before coding
2. HTML mockup screens approved on GitHub Pages
3. Android screens built to match, checked against worked examples
4. Remaining calculators added in batches
