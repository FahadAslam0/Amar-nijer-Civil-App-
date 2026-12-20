# Design system - Engineering Blueprint

Supplied by Samil on 19 December 2026, adapted for a phone estimation
tool used on site. Interfaces should feel drafted on a technical
drawing board: precise, annotated, built to specification. Aged
vellum paper, fine ink strokes, dimension callouts, registration
marks. Never glassy, neon, soft, or generic SaaS.

## Tokens

- Paper: #F5F0E8 primary, #FAF7F0 lighter, #FFFFFF component interior
- Grid: #D6CFC0 dashed lines or dot grid, 20px
- Ink: #1C1917 primary, #57534E secondary, #A8A29E muted
- Accent: blueprint blue #1E40AF for active/selected states
- Dimension red #C2410C only for dimension lines, highlighted
  quantities and errors (functional exception, used sparingly)
- Highlight: #FEF08A key result, #DBEAFE selected wash
- No gradients, no pure black, no saturated colour

## Typography

- Annotations and dimension labels: hand style (Caveat) or all-caps
  monospace, 11-14px, letter-spacing 0.05-0.1em
- Section headings: all-caps, wide letter-spacing, ink rule below
- Body: IBM Plex Sans / DM Sans, 13-15px
- Numbers, inputs and results: tabular monospace, never hand font.
  Quantities must be readable at a glance in sunlight.

## Components

- Every component has a visible ink border, 1-1.5px
- Radius 2-4px; pills fully rounded with ink border
- Elevation: offset shadow 2px 2px 0 #1C1917, never soft blur
- Pressed: diagonal shift and larger offset, or hatch/wash fill
- Disabled: 40% opacity, dashed border
- Transitions 100-150ms ease-in-out
- Touch targets at least 48dp even where lines are fine
- Thin outline icons only, no filled or colourful icons, no emoji

## Layout and annotation

- Left-aligned specification layout, sections divided by ink rules
  with numbered all-caps labels
- Corner registration marks and crosshairs at key sections
- Dimension markers: thin line, inward arrows, value above the line
- Dashed measurement zones, leader lines for callouts
- Grid visible behind diagrams; kept very subtle under dense inputs

## Diagram conventions

- Concrete: light wash with fine hatch where cut
- Reinforcement: ink bars/ties, red only for the dimension being edited
- Brickwork: brick coursing lines, openings dashed
- Dimension lines with extension lines and arrowheads, values in
  ft-inch and mm
- Section/plan labels in annotation style, e.g. SEC A-A, PLAN

## Tone

Technical specification language. Short labels, numbered sections,
callouts. No marketing copy.

## Standing rule: section result boxes (19 Dec 2026)

Every calculator section ends with a blue result box containing a
simple step-by-step calculation, not just the answer: the inputs
used (e.g. steel length provided), the unit rate (e.g. weight per
metre/foot), the total, then the result with wastage. The actual
result is highlighted. This applies to every section of every
element and Quick Work calculator built from now on, in mockup and
Android alike. The highlighted summary at the bottom of the screen
stays in addition.

Visibility (20 Dec 2026): the actual results (cement bags, sand,
aggregate, steel kg, bricks, litres, cost) stay visible at first
glance in each section's blue box. The detailed step-by-step
calculation is hidden by default behind a "Show calculation"
toggle in that box; tapping it reveals the steps, tapping again
("Hide calculation") collapses them.

Number display: maximum two digits after the decimal point,
especially millimetre values after unit conversion (304.80 mm,
not long decimal strings). Applies everywhere.

Diagrams: show two projections together, plan + section/elevation,
side by side, both live from the same inputs (19 Dec 2026).
