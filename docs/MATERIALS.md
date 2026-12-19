# Materials database

Foundation for guided finishing estimation, built 19 Dec 2026 at
Samil's direction: first create the database of finishing materials,
then guided estimation selects from it. Samil is learning finishing
work, so the database must teach while it estimates: every material
carries notes on application procedure, why it is used, and how the
finish looks, shown inside the estimation process itself, not hidden
in a separate manual.

Mockup: `mockup/materials.html` (DB-01), browsable cards with
category filter chips and search. Data lives in a JS `MATERIALS`
array in the mockup; in Android this becomes a user-managed database
table, like names in Lending Tracker: presets ship as starting
entries, Samil can add, edit and archive his own materials, brands,
coverage rates and prices over time.

## Schema

Each material entry has these fields:

| Field | Meaning |
|---|---|
| `name` | Material name as spoken on site, e.g. Plastic Paint |
| `category` | One of the categories below |
| `usedWhere` | Where it is applied, plain language |
| `why` | Why this material exists in the system, what goes wrong without it |
| `procedure` | Short ordered application steps |
| `finishLook` | How the finished surface looks and behaves |
| `unit` | Purchase/estimation unit: kg, litre, sft, Nos, rolls |
| `coverage` | Coverage text with editable default value, always marked "Editable default, verify" until Samil replaces it with site data |
| `alternatives` | What to use instead, and when |

Future Android fields: `id`, `brand`, `price`, `packSize`,
`archived`, user notes. Prices are not used in V1 quantities.

## Categories

- Surface Prep: rubbing stone, sandpaper grits, crack filler
- Putty & Primer: acrylic wall putty, white cement putty,
  water-based primer/sealer, alkali-resistant primer
- Interior Paint: distemper, plastic paint, standard emulsion,
  premium/luxury emulsion
- Exterior Paint: weathercoat, elastomeric waterproof paint
- Wood & Metal: wood primer, red oxide metal primer,
  synthetic enamel, PU polish/varnish
- Tiles & Stone: ceramic, porcelain/homogeneous, vitrified,
  marble, granite, mosaic
- Bedding & Grout: cement-sand bedding mortar, tile adhesive,
  cementitious grout, epoxy grout, waterproofing chemical/membrane
- Consumables: tile spacers, levelling clips, masking tape,
  drop sheet/protection

## Coverage defaults (editable, to verify)

Textbook starting values only, not facts. Samil's site data replaces
them: putty 12 sft/kg/coat, primer 120 sft/L/coat, plastic and
standard emulsion 100 sft/L/coat, luxury emulsion 120, weathercoat
90, enamel 120. Quantity formula in wizards:
`qty = area x coats / coverage`, wastage manual and shown separately.

## How guided wizards will use this

Finishing estimation is area-based (sft in, materials out) and
guided: the app asks questions with choices and one-line
explanations, Samil selects, materials follow. Example paint flow:
surface (interior wall / exterior wall / ceiling / wood / metal) ->
condition (new plaster / repaint / damp) -> finish level (only valid
options for that surface, e.g. plastic vs luxury vs weathercoat vs
enamel) -> area. Each selected material is pulled from this database
and its `why`, `procedure` and `finishLook` notes are shown beside
its quantity in the blue calculation box, so the estimate itself
teaches the system: rubbing, putty, primer, paint, in order, with
reasons. Tiles wizard likewise: floor/wall/bathroom -> tile type and
size -> bedding method -> grout, with waterproofing prompted for wet
areas.

## Brand product database (researched 19 Dec 2026)

Compiled into `mockup/materials.html` from `docs/research/`
(paint-brands-bd.md, paint-accessories-bd.md,
auxiliary-materials-bd.md). The page keeps the 32 generic teaching
entries and adds searchable/filterable brand data (category chips +
brand chips + search). Data is a compact JS `DB` object generated
from the research markdown tables; nothing beyond the research
files was invented, and NOT FOUND / stale-price flags are preserved
on the cards.

### Structure

- `DB.paint` — 147 paint products, tuple fields: brand, name,
  category, tier, sheen, coverage, coats, pack, price BDT (with
  source label/date in the cell), price per sft per coat, why /
  finish / durability note, drying/recoat, dilution/application,
  product link, image link, surface, chemistry, tools. Deep
  categorisation (surface, chemistry, sheen, tier) comes from the
  research taxonomy tables joined to the category comparison
  tables by brand + product name.
- `DB.wp` — 23 waterproofing products: brand, name, category,
  pack, price, coverage, procedure/curing, used where, source link.
- `DB.acc` — 91 curated accessory listings: name, category, size/
  spec, price BDT, price basis (Local BD / Overseas / Imported /
  Indicative), source link, use notes. The research file holds 133
  listings including context/range rows; the mockup renders 91
  representative listings matching the research completeness
  summary (application tools 34, surface prep 16, protection 11,
  mixing & cleaning 11, safety 10, access 9). Full listing detail
  stays in docs/research/paint-accessories-bd.md.

### Brand coverage summary (paint)

| Brand | Products | With BDT price* | With numeric coverage | With image |
| --- | --- | --- | --- | --- |
| Berger | 26 | 11 | 22 | 0 |
| Asian Paints | 28 | 1 | 19 | 0 |
| Elite | 20 | 4 | 14 | 2 |
| Kansai Nerolac (ex-RAK) | 17 | 0 | 13 | 17 |
| Nippon | 18 | 0 | 2 | 0 |
| Roxy | 16 | 11 | 0 | 0 |
| Rainbow | 21 | 18 | 0 | 18 |
| Pailac | 1 | 1 | 0 | 0 |
| **Total** | **147** | **46** | **70** | **37** |

\* At least one BDT figure (official/retailer/secondary/starts-from);
not necessarily pack-tied or current. Several Berger retailer prices
are stale (2024) or out of stock and are flagged on the cards.
Coverage: 65 of 147 usable BD figures after excluding 2 suspect-unit
Kansai figures and 3 non-BD-sheet Asian figures, both flagged.
Price per sft per coat is calculable for only 11 of 147 (all
Berger, retailer prices); elsewhere it stays NOT FOUND, never
estimated. Category distribution: exterior weathercoats 27,
primers/sealers 26, interior premium/luxury 24, enamels 20,
putties 14, interior economy 14, wood/metal primers 10,
distempers 6, other coatings 6.

Waterproofing: 23 products (Asian SmartCare 4, Berger 5, Elite 6,
Sika 3, Fosroc 5). Best documented: Asian SmartCare BD sheets and
SikaTop-107 (3 kg/m2 total, 25 kg set, retail 4,500-4,800 BDT).
Berger HomeShield figures are Berger India, BD availability
unconfirmed, flagged in research.

Accessories: 91 curated listings, 82 of the research summary's 91
item types with usable price. Price basis matters: Local BD is
closest to market; Overseas (Daraz) and Imported (Ubuy/EasyBuy)
are not BD shop prices and are labelled per card. No direct
accessory image URLs were returned by sources, so cards link to
the source/picture page instead of guessing CDN URLs.

### RAK -> Kansai Nerolac note

Kansai Nerolac acquired a majority stake in RAK Paints Ltd.
Bangladesh in 2018; the company is now Kansai Nerolac Paints
(Bangladesh) Limited. RAK-branded paint is not a current
purchasable catalogue and must not be labelled "RAK" in the app
without this note. The 17 products under Kansai Nerolac are the
current successor range from official BD sheets. Historical RAK
names (Intone, Clean Wash, Weather King etc., 2011 document) carry
no current price/coverage/availability claim; see
docs/research/paint-rak.md appendix.

### Gaps

- Cross-brand price/sft comparison is blocked outside Berger:
  brands publishing coverage (Asian, Kansai, Elite, Nippon) mostly
  do not publish prices; brands publishing prices (Roxy, Rainbow)
  do not publish coverage. Dealer price lists are the highest-value
  next collection step.
- Official BD prices almost nowhere; Berger BD current catalogue/
  PDS and product images missing (0 images), Asian/Nippon/Roxy/
  Pailac images also 0; only Kansai (17), Rainbow (18) and Elite
  (2) have stable image links, 37 of 147 total.
- Coverage basis differs by brand (Berger 1-coat catalogue figures
  vs Asian 1/2-coat system figures vs Elite basis unstated); do
  not mix bases in one calculation without noting it.
- Flagged figures to verify: Kansai Ideaz/Metallic coverage unit,
  Elite 3 in 1 Putty unit conflict, Berger WeatherCoat Coool
  coverage, Asian BD-vs-India coverage basis, Rainbow price-to-pack
  mapping, Sika Seal-109 price/coverage, sealant consumption.
- Until verified, app defaults must label source, date and basis
  (official/retailer/stale) and never compute price/sft/coat where
  any input is NOT FOUND.
