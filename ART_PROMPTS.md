# Art prompts
Every prompt is 400 characters or less. Attach the matching picture from `tools/refs/` each time: the prompt relies on it for the style. Send sheets back whole, no cutting needed.

## Cartel faces 1
Attach: alter_egos.jpg
```
Match attached style: photoreal boss portraits, chest-up, near-black, green rim light. 1024x1024: 3x3 grid, thin green dividers. Animal heads on human bodies, serious. No text.
1. pigeon, tracksuit
2. rat, leather coat
3. bulldog, gold chain
4. crow, black suit
5. goat, fur coat
6. rooster, red silk shirt
7. hooded man, scorpion on shoulder
8. cobra, white suit
9. hyena, loud shirt
```
`python3 tools/cut_sheet.py SHEET grid crest_pigeon crest_rat crest_bulldog crest_crow crest_goat crest_rooster crest_scorpion crest_cobra crest_hyena`

## Cartel faces 2
Attach: alter_egos.jpg
```
Match attached style: photoreal boss portraits, chest-up, near-black, green rim light. 1024x1024: 3x3 grid, thin green dividers. Animal heads on human bodies, serious. No text.
1. wolf, grey overcoat
2. shark, navy suit
3. boar, tank top
4. gorilla, pinstripes
5. bull, nose ring, vest
6. panther, velvet jacket
7. octopus, captain coat
8. dragon, gold robe
9. lion, white fur coat
```
`python3 tools/cut_sheet.py SHEET grid crest_wolf crest_shark crest_boar crest_gorilla crest_bull crest_panther crest_kraken crest_dragon crest_lion`

## New dope
Attach: icons.jpg
```
Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text. Last 7 cells empty.
1. open bag of glassy blue-white shards
2. open bag of neon pink powder, gold spoon
```
`python3 tools/cut_sheet.py SHEET grid item_crystal item_tusi`

## Cartel graffiti
Attach: NOTHING, just the prompt.jpg
```
1024x1024: 3x3 grid, thin green dividers. One spray-paint graffiti emblem per cell, thick outline, drips, bright colors, pure black background. No letters, no wall.
1. spray can with a grin
2. boombox
3. sneakers hanging on a wire
4. skull biting a rose
5. burning banknote
6. angry teddy with a bat
7. ghost in a cap
8. robot cop
9. angel with brass knuckles
```
`python3 tools/cut_sheet.py SHEET grid tag_can tag_boombox tag_sneakers tag_skull_rose tag_burning_bill tag_teddy tag_ghost tag_robot tag_angel`

## City walls
Attach: jobs.jpg
```
Match attached style. 1024x1024: 3 stacked panels, thin green dividers. Flat brick wall seen straight on at night, middle empty. No people, no text, no graffiti.
TOP: red brick, one lamp above
MIDDLE: dark brick, pipes at the edges
BOTTOM: painted brick, peeling green, wet
```
`python3 tools/cut_sheet.py SHEET banners wall_0 wall_1 wall_2`

## Jobs 9: Cigarette Smuggling Route, Empty the Strip Club Safe, Bank Robbery
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Van on a border road, cigarette cartons under a tarp
MIDDLE: Empty strip club, gold pole in a spotlight, open wall safe
BOTTOM: Marble bank vault, round door open, duffel bags of cash
```
`python3 tools/cut_sheet.py SHEET banners job_j34 job_j37 job_j3`

## Jobs 10: Rob a Record Label Vault, Knock Over a Pawn Shop King, Funeral Home Shuffle
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Vault of platinum records, one missing, laser beams
MIDDLE: Pawn shop back office, crystal vial in a caged case
BOTTOM: Hearse, coffin sliding out, taped bricks under the satin
```
`python3 tools/cut_sheet.py SHEET banners job_j27 job_j38 job_j61`

## Jobs 11: Tear Apart a Local Gang, Grand Theft Auto Ring, Shake Down the Fish Market
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Wrecked gang hideout, flipped pool table, broken neon
MIDDLE: Chop shop, half-stripped sports cars on lifts, sparks
BOTTOM: Fish market slab, giant tuna, cooler stuffed with cash
```
`python3 tools/cut_sheet.py SHEET banners job_j18 job_j19 job_j62`

## Jobs 12: Raid an Auction House, Hijack an Embassy Diplomat, Casino Heist
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Auction stage, antique pocket watch on a lit pedestal
MIDDLE: Diplomat limo in the rain, open pouch, emerald spider
BOTTOM: Casino vault, towers of chips and cash on a cart
```
`python3 tools/cut_sheet.py SHEET banners job_j28 job_j39 job_j20`

## Jobs 13: Assassinate a Rival Boss, Cartel Initiation Brawl, Cartel Warehouse Raid
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Rooftop ledge, scoped crossbow, one lit penthouse far away
MIDDLE: Desert fight pit, headlights, diamond grill on a barrel
BOTTOM: Desert cartel warehouse, blown gate, brick pallets inside
```
`python3 tools/cut_sheet.py SHEET banners job_j40 job_j43 job_j4`

## Jobs 14: Storm an Oligarch’s Yacht, Swap the Evidence Room, Broker a Black Market Arms Deal
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Superyacht deck, speedboat alongside, jewelled egg on velvet
MIDDLE: Evidence room shelves, sealed bags swapped for flour sacks
BOTTOM: Hangar, open crates of rifles and launchers, scales, cash
```
`python3 tools/cut_sheet.py SHEET banners job_j44 job_j63 job_j42`

## Jobs 15: Heist a Diamond Exchange, Lift a Senator’s Black Book, Government Depository Heist
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Diamond exchange trays, blasted glass, black opal ring
MIDDLE: Senator's library, wall safe behind a portrait, black book
BOTTOM: Flooded underground vault, giant steel door, gold pallets
```
`python3 tools/cut_sheet.py SHEET banners job_j29 job_j45 job_j21`

## Jobs 16: Steal RPGs from the Military, Hijack a Night Train, Buy a Prison Wing
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Halted army truck on a mountain road, open rocket crates
MIDDLE: Freight train on a high bridge, motorbike on the roof
BOTTOM: Prison cell with chandelier, velvet armchair, rent ledger
```
`python3 tools/cut_sheet.py SHEET banners job_j22 job_j64 job_j65`

## Jobs 17: Government Armory Heist, Sink a Rival Freighter, Mercenary Coup Contract
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Federal armory, endless rifle racks, hole blown in the wall
MIDDLE: Freighter sinking in black water, burning containers
BOTTOM: Presidential desk, torn flag, war map, helicopter outside
```
`python3 tools/cut_sheet.py SHEET banners job_j5 job_j66 job_j46`

## Jobs 18: Rob the Federal Reserve, Submarine Drug Run, Slay a Drug Lord on his Island
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Gold bar vault, hovering drone, red diamond on a cushion
MIDDLE: Submarine surfaced in fog, open hatch, stacked bricks
BOTTOM: Storm island villa, broken gate, ivory revolver on sand
```
`python3 tools/cut_sheet.py SHEET banners job_j23 job_j41 job_j48`

## Jobs 19: Empty the World Bank Reserve, Take the Diamond Mine, Destroy a Rival Empire
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: World bank bullion hall, gold towers, stalled forklift
MIDDLE: Open-pit diamond mine at night, spiral road, floodlights
BOTTOM: Burning seaside mansion, warship guns in the foreground
```
`python3 tools/cut_sheet.py SHEET banners job_j47 job_j67 job_j24`

## Jobs 20: Rig a National Election, Topple an Old World Crime Dynasty, Steal a Satellite
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Back room of ballot boxes, shredder, confetti cannon
MIDDLE: Castle hall, torn portraits, black crown on a throne
BOTTOM: Satellite strapped to a flatbed truck, bolt cutters
```
`python3 tools/cut_sheet.py SHEET banners job_j68 job_j49 job_j69`

## Jobs 21: Buy Out a Navy, Empty a Swiss Vault, Topple a Small Government
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Harbor of warships, ring of ship keys on a cash case
MIDDLE: Swiss vault, hundreds of empty open boxes, one tidy chair
BOTTOM: One tank by a small palace, beach towel on the turret
```
`python3 tools/cut_sheet.py SHEET banners job_j70 job_j71 job_j72`

## Jobs 22: Redraw the Border, Hold a Continent for Ransom
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Desert border fence, bulldozer, giant map with a red line
MIDDLE: Command bunker, dark continent on screens, red button
```
`python3 tools/cut_sheet.py SHEET banners job_j73 job_j74`
