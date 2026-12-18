# Amar Nijer Civil App

A civil engineering estimation app, built gradually, version by version.

V1 is the calculation core only: enter member dimensions, see a live
section/plan diagram, and get exact quantities (surface area, volume,
steel, material quantities) with the formula steps shown. No BOQ, no
reports, no costing totals in V1. The engineer writes the quantities
down and prepares the BOQ separately.

## Repository layout

- `android/` - the native Android app (Kotlin), APK built by GitHub Actions
- `mockup/` - HTML screens for approving design and flow, hosted on GitHub Pages
- `docs/` - agreed scope, engineering defaults, formula list, worked examples

The mockup and the Android app share one formula specification in
`docs/`, and the same worked examples are used as tests on both sides,
so the numbers can never disagree.

## Organisation

Two doors into one formula engine:

- **Elements first:** Footing, Column, Beam, Slab, Stair, Wall.
  Dimensions are entered once; work options (concrete, steel, plaster,
  brickwork) are selected inside the element.
- **Quick Work:** standalone calculators for volume, surface area,
  plaster, brickwork, concrete mix, mortar and steel weight.

Estimation only. This app calculates quantities from dimensions and
reinforcement entered by the engineer; it does not design structures.
