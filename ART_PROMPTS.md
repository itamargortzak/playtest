# Art prompts
Every prompt is 400 characters or less. Attach the matching picture from `tools/refs/` each time: the prompt relies on it for the style. Send sheets back whole, no cutting needed.

## Boss Alter Egos
Attach: bosses.jpg
```
Same 5 faces and clothes as the attached picture, as sharp portraits. 1024x1024: 3x3 grid, thin green dividers. Chest-up, near-black, green rim light, painterly, no text. Last 4 cells empty.
1. elder yakuza, black kimono
2. kingpin facing us, dark suit
3. bearded accountant, black suit
4. grey-bearded don, open collar
5. commander, headset, green vest
```
`python3 tools/cut_sheet.py SHEET grid ego_boss_japan ego_boss_netherlands ego_boss_egypt ego_boss_india ego_boss_venezuela`

## Your crew, sharp
Attach: crew.jpg
```
Same 6 men, faces and clothes as the attached picture, as sharp portraits. 1024x1024: 3x3 grid, thin green dividers. Chest-up, near-black, green rim light, painterly, no text. Last 3 cells empty.
1. street thug, hoodie, fist up
2. dealer, track jacket
3. soldier, tactical vest
4. hitman, suit, silenced pistol
5. captain, suit, cigar
6. underboss, grey hair, vest
```
`python3 tools/cut_sheet.py SHEET grid item_thug item_dealer item_soldier item_hitman item_captain item_underboss`

## Local bosses
Attach: alter_egos.jpg
```
Match attached style. 1024x1024: 3x3 grid, thin green dividers. Adult crime-boss portraits, chest-up, near-black, green rim light, no text. Last 3 cells empty.
1. skinny man, two phones
2. old Spaniard, straw hat
3. tall blond, fur collar
4. Japanese man, neck tattoo
5. smiling man, floral shirt
6. slick man, glass eye
```
`python3 tools/cut_sheet.py SHEET grid rival_0 rival_1 rival_2 rival_3 rival_4 rival_5`

## Gifts and cartel base
Attach: icons.jpg
```
Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text.
1. fat envelope, green bow
2. brown paper bag, green bow
3. steel toolbox, green bow
4. steaming soup pot, bow
5. gold megaphone, green bow
6. shoebox of cash, green bow
7. sandbag wall, barbed wire
8. war map with knives
9. steel bunk beds
```
`python3 tools/cut_sheet.py SHEET grid ico_gift_cash ico_gift_dope ico_gift_gear ico_gift_soup ico_gift_word ico_gift_pack ico_walls ico_war ico_rooms`

## Storage 1
Attach: icons.jpg
```
Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text.
1. sneaker, hollow sole
2. jeans, secret pocket
3. worn black backpack
4. old gym bag
5. car trunk, false floor
6. small boarded-up house
7. three stacked containers
8. brick warehouse
9. loading hall with trucks
```
`python3 tools/cut_sheet.py SHEET grid item_shoe item_jeans item_backpack item_gymbag item_trunk item_stash item_containers item_warehouse item_distcenter`

## Storage 2 and cartel leagues
Attach: icons.jpg
```
Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text.
1. crane over container trains
2. rail and truck terminal
3. huge harbor, cargo ship
4. rusty iron badge
5. brass badge, brick
6. silver badge, skyline
7. gold badge, eagle
8. platinum badge, compass
9. emerald badge, globe
```
`python3 tools/cut_sheet.py SHEET grid item_hub item_terminal item_port ico_league0 ico_league1 ico_league2 ico_league3 ico_league4 ico_league5`

## Cartel war 1
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Dark garage, men around a map on a car hood, guns laid out in rows
2. Rival clubhouse, doors blown open, crew loading bags of cash into a van
```
`python3 tools/cut_sheet.py SHEET scenes out_war_ready out_war_won`

## Cartel war 2
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Empty clubhouse vault, burnt chairs, one man sitting on the steps, head down
2. Briefcase of cash slid across a long table to a gloved hand, rivals watching
```
`python3 tools/cut_sheet.py SHEET scenes out_war_lost out_war_tribute`

## Outcomes 3
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Fat envelope sliding to a police officer's hand under a cafe table
2. Man in a good coat strolling out of a police station at dawn
```
`python3 tools/cut_sheet.py SHEET scenes out_paid out_walked`

## Outcomes 4
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Bare cell, orange uniform on a bunk, a hand on the bars
2. Suitcase emptied on a steel table, gloved hands holding up a sock, proud sniffer dog
```
`python3 tools/cut_sheet.py SHEET scenes out_jail out_search`

## Outcomes 5
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Agents in grey carrying out the safe, only a calculator left on the floor
2. Empty raided warehouse, doors blown off, evidence tape, one lonely shelf
```
`python3 tools/cut_sheet.py SHEET scenes out_audit out_raid`

## Outcomes 6
Attach: outcomes.jpg
```
Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark.
1. Ransacked apartment, kicked-in door, empty safe, boot print on the sofa
2. Dented front door still shut, dropped crowbars and one sneaker on the mat
```
`python3 tools/cut_sheet.py SHEET scenes out_robbed out_defended`

## Jobs 7: Armoured Car Robbery, Corrupt the Docks, Hijack a Liquor Truck
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Armoured van, rammed open rear doors, flying bills
MIDDLE: Foggy dock, open container, customs stamp, fat envelope
BOTTOM: Liquor truck, open back, amber crates, silver flask
```
`python3 tools/cut_sheet.py SHEET banners job_j15 job_j16 job_j26`

## Jobs 8: Run a Speakeasy, Steal an Irezumi Ledger, Gang Extortion Run
Attach: jobs.jpg
```
1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text.
TOP: Speakeasy bar behind a sliding bookshelf, glowing bottles
MIDDLE: Tattoo den, ink bottles, needles, open ledger of dragons
BOTTOM: Row of shop shutters, each with a cash envelope pinned on
```
`python3 tools/cut_sheet.py SHEET banners job_j33 job_j36 job_j17`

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
