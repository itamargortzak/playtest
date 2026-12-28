"""Writes ART_PROMPTS.md. Edit a scene here and run it again."""
import json,subprocess,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
J=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync('data/config.js','utf8'),c);const s=fs.readFileSync('core/economy.js','utf8');const a=s.slice(s.indexOf('[ // id, level, name'),s.indexOf('].forEach(function(a){var j={id:a[0]')+1);const x=vm.runInContext('('+a+')',c);console.log(JSON.stringify(vm.runInContext('JOBS',c).map(j=>[j.id,j.id=='j41'?30:j.lvl,j.name]).concat(x.map(a=>[a[0],a[1],a[2]]))))"],cwd=R))
S=dict(
j0="a rusty garbage truck idling in a wet alley at dawn, hazard lights blinking, one worker in an orange vest leaning on it with a coffee",
j50="a lone lookout in a dark hoodie under a flickering streetlight on a street corner, watching a police car roll by far away",
j51="a plain brown paper package on the seat of an old scooter outside a closed corner shop, keys in the ignition, engine running",
j100="a narrow back alley at night, a baseball bat leaning on a brick wall in the foreground, a tourist with a camera and a lost map in the distance",
j101="a crowded bus station platform, a leather wallet half out of a coat pocket, a hand with brass knuckles tucked away behind a newspaper",
j102="a small liquor store at night seen from the street, neon glow, a nervous figure in a cap at the door, a knife hilt at his belt",
j1="a tiny corner store after dark, cash register drawer open under a bare bulb, two silhouettes waiting outside the glass door",
j11="a parked street car on an empty road, driver window down, a baseball bat on the hood and loose ignition wires glowing under the wheel",
j30="a back room print press spitting out sheets of green banknotes, wet bills pegged on a washing line, one lamp",
j12="an empty underpass at night, three figures with bats leaning on the wall, waiting, breath visible in the cold",
j13="a packed night market, four sly figures spread through the crowd, one already holding someone's gold watch up to the light",
j25="a high-end jewellery shop window at night with a single bat resting against the glass, necklaces glittering, one loupe on a velvet tray",
j31="a table covered in dozens of cheap burner phones, all screens lit, cables everywhere, two men packing them in bags",
j2="a steel stash house door left open a crack, light spilling over stacked taped parcels, a pistol on a crate",
j32="a man asleep in an armchair with a knife on his lap, guarding a pile of duffel bags in a bare apartment",
j35="an underground boxing ring under one hard light, a boxer on his stool being handed an envelope, a bloody mouthguard on the canvas",
j14="a dark sedan crawling past a graffiti corner with its lights off, back window half down",
j60="a basement poker table under a green lamp, piles of chips, six terrified men in golf shirts, one bowl of dip untouched",
j15="an armoured cash van boxed in on a bridge by two black cars, its back doors dented, bills floating in the air",
j16="a foggy container dock at night, a customs officer shaking hands with a man in a long coat, a crane lifting one marked container",
j26="a liquor truck on a dark interstate shoulder with its cargo door up, crates of bottles glowing amber, a silver flask on the bumper",
j33="a hidden bar behind a sliding bookshelf, warm light, bottles to the ceiling, a doorman peering through the slot",
j36="a quiet tattoo den with ink bottles and needles, an old leather ledger of dragon drawings open on a low table",
j17="a row of small shops with shutters half down, a man in a suit collecting an envelope while two big men stand by the door",
j34="a night border road, two vans loaded with cigarette cartons under tarps, headlights off, moonlit hills",
j37="an empty strip club after closing, a gold pole in a single spotlight, an open wall safe behind the bar",
j3="a grand marble bank hall at night, a masked crew of three with duffel bags walking calmly to an open vault",
j27="a record label vault lined with platinum records, one frame missing from the wall, laser lines cut by smoke",
j38="a cluttered pawn shop back office, a crystal vial in a locked glass case, shelves of stolen guitars and watches",
j61="a black hearse behind a funeral home, coffin half slid out and clearly too heavy, taped parcels showing under the lining",
j18="a wrecked rival hideout, overturned pool table, broken neon sign, five calm men standing in the doorway",
j19="a chop shop full of half-dismantled sports cars, sparks from a grinder, a speedboat hanging from chains",
j62="a fish market before sunrise, men in suits between piles of tuna and ice, an envelope handed over a cutting board",
j28="a black-tie auction hall, chandeliers, an antique pocket watch on a spotlit stand, a masked guest rising from his seat",
j39="a diplomatic limousine stopped on a rainy embassy road, a sealed pouch on the wet asphalt, an emerald spider brooch beside it",
j20="a casino rooftop at night with a helicopter hovering, ropes down, the strip glowing below",
j40="a sniper's nest in a dark window, rifle on a tripod, a single lit penthouse across the city",
j43="a desert compound yard ringed by car headlights, a circle of shirtless fighters, a diamond grill glinting on an oil drum",
j4="a cartel warehouse in the desert at night, floodlights, crates to the ceiling, an armed convoy arriving in dust",
j44="a superyacht at night with every deck lit, a fast black boat gliding up to its stern, a jewelled egg visible through a cabin window",
j63="a police evidence room, metal shelves of sealed bags, one shelf being swapped for sacks of flour by men in borrowed uniforms",
j42="an aircraft hangar where two rival groups stand far apart over open crates of rifles, one broker in a white suit between them",
j29="a diamond exchange trading floor behind bulletproof glass, trays of stones, one black opal ring lit from below",
j45="a senator's private library, a hidden wall safe behind an oil painting, a small black book on green leather",
j21="an underground government vault with a round steel door the size of a truck, gold bars on pallets, water at the floor",
j22="a military convoy halted on a mountain road at night, crates of launchers on the last truck, soldiers looking the wrong way",
j64="a night freight train crossing a high bridge, four motorbikes racing alongside, one rider on the ladder",
j65="a prison corridor where one cell has a chandelier, a velvet armchair and an open door, guards saluting",
j5="a federal armory with endless racks of rifles, a blast hole in the concrete wall, dust and torchlight",
j66="a rival freighter tilting in black water, fire on deck, four small boats leaving in formation",
j46="a presidential palace at night with tanks at the gates, a mercenary officer unfolding a map on a jeep hood",
j23="the federal reserve gold vault, walls of gold bars, a stealth aircraft shadow across the skylight, one red diamond on a cushion",
j48="a private island villa on a cliff under a storm, searchlights, a landing craft on the beach, an ivory revolver on the sand",
j41="a submarine surfacing in moonlit Atlantic fog, hatch open, crates being passed down by crew",
j47="a bullion hall under a world bank, robot forklifts stopped, pallets of gold reflected on a polished floor",
j67="a giant open pit diamond mine at night, spiral road with convoys, floodlights and helicopters",
j24="a rival crime lord's skyscraper burning at the top, attack helicopters circling, an empty throne-like chair in the foreground",
j68="a campaign stage with balloons and confetti cannons, stacks of ballot boxes backstage, a man in the wings pulling strings on a control desk",
j49="an ancient European castle hall, long table of dead candles, family portraits torn, a heavy black crown on the chair",
j69="a satellite dish yard under stars, a satellite being winched onto a flatbed truck by men in space-style suits",
j70="a harbor full of grey warships at dusk, an admiral handing over a ring of keys, a briefcase of cash on a barrel",
j71="a Swiss mountain vault, polished steel deposit boxes all hanging open, a very neat banker sitting alone on a chair",
j72="a small capital city at dawn, one tank with a man in a hawaiian shirt on top, government flag being lowered",
j73="a border fence being moved across a desert by bulldozers at night, a general looking at an enormous map",
j74="a dark continent seen from a command bunker screen wall, cities going black one by one, one red button under glass")
E=[('rookie','young adult man, 20s, grey hoodie, bruised cheek, half smile, trying to look tougher than he is'),('corner_queen','woman, 30s, gold hoop earrings, slicked bun, puffer jacket, chewing gum, unimpressed stare'),('deli_guy','heavy man, 50s, white deli apron, gold chain, pencil behind the ear, knowing grin'),
('night_driver','man, 30s, leather driving gloves, racing jacket, headlights reflected in his eyes, totally silent look'),('nana','tiny woman, 80s, enormous fur coat, big dark sunglasses, pearls, knitting needle in hand'),('dj_blackout','man, 30s, oversized headphones, mirrored visor, mesh shirt, club smoke'),
('saint','man, 40s, spotless white suit, rosary wrapped around his fist, calm and terrifying'),('madame_v','woman, 50s, black veil hat, long cigarette holder, velvet gloves, one raised eyebrow'),('doctor','man, 40s, surgical gown worn wrong, rubber gloves, too many pens, unsettling smile'),
('counselor','man, 50s, perfect charcoal suit, silver hair, gold fountain pen, shark smile'),('ghost','person in a white silk balaclava and long pale designer coat, only the eyes visible'),('tiger_lady','woman, 40s, leopard fur, emerald jewellery, a real tiger resting its head on her shoulder'),
('oligarch','man, 60s, fur-collar coat over bare chest, heavy gold watch, frost in his beard'),('el_gato','elegant man in a black tuxedo wearing a polished gold cat mask'),('boss_usa','man, 70s, aging mafia don, camel coat, cigar smoke, heavy eyelids'),
('boss_japan','man, 70s, austere elder in black formal kimono, tattoo edge at the collar, katana hilt in frame'),('boss_netherlands','man, 30s, hard-faced kingpin, black tracksuit, thick silver chain, city lights behind'),('boss_egypt','man, 50s, severe thin face, round glasses, dark galabeyya, plain black onyx ring, abacus under the arm'),
('boss_india','man, 40s, commanding lieutenant, cream bandhgala suit, thick moustache, ruby ring'),('boss_venezuela','man, 40s, granite-faced ex-commander, black tactical kit, scar through the eyebrow, beret'),('chemist','woman, 40s, cracked goggles on her forehead, stained lab coat, glowing blue flask'),
('repo_man','huge man, 40s, sleeveless denim jacket, crowbar on the shoulder, someone else\'s car keys on his finger'),('curator','thin man, 60s, burgundy velvet blazer, monocle, white gloves holding a tiny marble bust'),('kingmaker','woman, 60s, silver hair, black military-cut coat, hands resting on the back of an empty gold throne')]
O=[('held','the crew standing over beaten attackers in an alley, one dusting off his jacket, bats on the ground'),('beaten','a man in a suit sitting against a wet brick wall, tie ripped, pockets turned inside out, one shoe missing'),
('ran','a man vaulting a backyard fence at full sprint, washing line and a startled dog, banknotes flying out of his pockets'),('boss','an empty throne-like leather chair in a wrecked luxury office, a coat being laid over it, the city below'),
('paid','close view of a fat envelope sliding from one gloved hand to a police officer\'s hand under a cafe table'),('walked','a police station front door swinging open at dawn, a man in a good coat walking out calmly while officers hold the door'),
('jail','a bare prison cell, orange uniform on a bunk, light through the bars drawing lines on the wall, a hand on the bars'),('search','a small airport back room, an open suitcase emptied over a steel table, gloved hands holding up a sock, a sniffer dog sitting proudly'),
('audit','an office stripped bare by tax agents, men in grey carrying out the safe, the desk and the plant, one calculator left on the floor'),('raid','an empty warehouse after a police raid, doors blown off, evidence tape, one lonely shelf, tyre marks'),
('robbed','a ransacked apartment, door kicked in, empty safe open, one curtain blowing, a muddy boot print on the sofa'),('defended','a front door full of dents that never opened, a pile of dropped crowbars and a single sneaker on the mat')]
I=[('home','a small brownstone front stoop with one lit window'),('missions','a wanted-style poster pinned to a board by a switchblade, blank paper with a red circle'),('skills','a clenched fist made of lifting chains and gold links'),
('board','a three-step winners podium built from stacked banknotes'),('ego','a theater mask split in half: one side street bandana, one side polished chrome'),('deal','an open leather suitcase packed with small sealed bags, glowing green from inside'),
('jobs','a black ski mask resting on a rolled-up blueprint'),('vegas','a miniature roulette wheel spinning, ball in mid air, one tall stack of chips'),('facilities','a tiny factory with three chimneys puffing green smoke, on a slab of concrete'),
('inv','a black market stall: a car trunk open and lined with velvet, gear neatly arranged inside, lit from within'),('crew','three small figures in coats standing back to back on a manhole cover'),('fights','two crossed baseball bats behind a cracked boxing glove'),
('cartel','a round table with six empty chairs and one hanging lamp, seen from above at an angle'),('projects','a scale model of a tower under construction with a tiny gold crane'),('settings','an oily gearbox of three interlocking gears with a wrench stuck in it'),
('strength','a dumbbell with safes as weights, bar slightly bent'),('toughness','a brick wall with a flattened bullet stuck in it'),('charisma','an old silver microphone with a single rose taped to it'),('swag','a pair of oversized mirrored sunglasses with palm trees in the reflection'),
('power','a single oversized bullet standing upright, green sparks around its tip'),('defense','a scratched steel riot door, folded like a shield, with one peephole'),('attack','a slingshot loaded with a grenade pin, stretched tight'),('dope','a taped brick parcel on a tiny postal scale'),
('heat','a police siren light bubble spinning red and blue in fog'),('clinic','a battered first aid box with a cartoon plaster and a get-well flower'),('shield','a rocking chair with a crocheted blanket and a shotgun across it on a porch')]
B="Cinematic crime-game sheet, 1024x1024: 3 stacked banners, each 1024x340 (3:1), thin 2px dark green dividers. Near-black (#0a0a0a), soft neon-green rim light, photorealistic, no text, no logos, top-left light. Subjects RIGHT 50% of each, vertically centered. The LEFT 40% of every banner fades to plain near-black with nothing in it. Mood: the quiet minute before it happens. Movie-poster gravitas with a wink."
P="1024x1024 sheet, 3x3 grid of 341x341 square cells, thin 2px dark green dividers. Crime-game character portraits: near-black (#030a03) background, neon-green rim light upper-left, photoreal-painterly. Chest-up, three-quarter view, head fully inside the cell with space above it, looking straight at the player. Every character is an adult, original, and reads instantly at small size: one strong prop or silhouette each. Attitude: calm, iconic, slightly absurd, sharply rendered. No text, no logos."
G="1024x1024 sheet, 3x3 grid of 341x341 square cells, thin 2px dark green dividers. Crime-game menu icons: near-black (#030a03), 3/4 isometric, neon-green rim light upper-left, photoreal-painterly Diablo 2 / Cyberpunk. ONE bold object per cell, centered, filling about 75% of it, simple strong silhouette that still reads at 26 pixels, subtle shadow. Slightly absurd but sharply rendered. No text, no numbers, no faces. Make them POP."
C="Cinematic crime-game sheet, 1024x1024: 2 stacked banners, each 1024x512 (2:1), thin 2px dark green divider. Near-black (#0a0a0a), soft neon-green rim light, photorealistic, no text, no logos, top-left light. Main subject LEFT of center. The top-right corner and the bottom strip of each banner stay dark and empty. Mood: the moment after. Dry humor, no gore."
def chunk(l,n):return [l[i:i+n] for i in range(0,len(l),n)]
fb={'j0':0,'j50':0,'j51':0,'j100':0,'j101':0,'j102':0}
J.sort(key=lambda j:(j[1],0 if j[0] in('j100','j1','j11') else 1));miss=[j for j in J if j[0] not in S];assert not miss,miss
out=['# Art prompts','Sheets can come back a bit crooked. Send the whole sheet, no cutting needed. Attach the matching reference picture from `tools/refs/` to every prompt.\n']
def sheet(t,head,rows,kind,ids):out.append(f'## {t}\n```\n{head}\n\n'+'\n\n'.join(rows)+f'\n```\n`python3 tools/cut_sheet.py SHEET {kind} {" ".join(ids)}`\n')
for i,c in enumerate(chunk(J,3)):sheet(f'Jobs {i+1} (level {c[0][1]} to {c[-1][1]})',B,[f'BANNER {k+1} — {j[2].upper()}: {S[j[0]]}.' for k,j in enumerate(c)],'banners',['job_'+j[0] for j in c])
for i,c in enumerate(chunk(E,9)):
    e=9-len(c);sheet(f'Alter Egos {i+1}',P+(f' Leave the last {e} cells empty.' if e else ''),['Cells 1-%d:\n'%len(c)+'\n'.join(f'{k+1}. {x[1]}' for k,x in enumerate(c))],'grid',['ego_'+x[0] for x in c])
for i,c in enumerate(chunk(I,9)):
    e=9-len(c);sheet(f'Icons {i+1}',G+(' Leave the last cell empty.' if e==1 else f' Leave the last {e} cells empty.' if e else ''),['Cells 1-%d:\n'%len(c)+'\n'.join(f'{k+1}. {x[1][0].upper()+x[1][1:]}' for k,x in enumerate(c))],'grid',['ico_'+x[0] for x in c])
for i,c in enumerate(chunk(O,2)):sheet(f'Outcomes {i+1}',C,[f'BANNER {k+1}: {x[1]}.' for k,x in enumerate(c)],'scenes',['out_'+x[0] for x in c])
open(os.path.join(R,'ART_PROMPTS.md'),'w').write('\n'.join(out));print(len(J),'jobs',sum(1 for o in out if o.startswith('##')),'sheets')
