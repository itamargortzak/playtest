"""Writes ART_PROMPTS.md. Edit a scene here and run it again. Every prompt must stay within 400 characters, spaces included."""
import json,subprocess,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');MAX=400
J=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync('data/config.js','utf8'),c);const s=fs.readFileSync('core/economy.js','utf8');const a=s.slice(s.indexOf('[ // id, level, name'),s.indexOf('].forEach(function(a){var j={id:a[0]')+1);const x=vm.runInContext('('+a+')',c);console.log(JSON.stringify(vm.runInContext('JOBS',c).map(j=>[j.id,j.id=='j41'?30:j.lvl,j.name]).concat(x.map(a=>[a[0],a[1],a[2]]))))"],cwd=R))
B="1024x1024, 3 stacked panels, thin green dividers. Match attached style: near-black, 3/4 isometric, neon-green rim light, painterly. Subject right, left third black. No people, no text."
P="Match attached style. 1024x1024: 3x3 grid, thin green dividers. Adult crime-boss portraits, chest-up, near-black, green rim light, no text."
G="Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text."
C="Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark."
# Jobs: places and objects, never people, like the project panels
S=dict(
j0="Rusty garbage truck, burst bin bags, orange vest on the door",
j50="Street corner, buzzing lamp, whistle on a hydrant, lawn chair",
j51="Old scooter, black duffel bag strapped on, crumpled map",
j100="Back alley, bat on bricks, dropped camera and tourist map",
j101="Bus station bench, open wallets, brass knuckles in a newspaper",
j102="Liquor store counter, open till, knife stuck in the wood",
j1="Corner store counter, smashed register, coins, broken glass",
j11="Parked car, broken window, bat on hood, hanging wires",
j30="Back-room money press, wet bills on a washing line",
j12="Dark underpass, bats on the wall, one lost shoe, flickering lamp",
j13="Market stall at night, pile of stolen wallets and watches",
j25="Smashed jewellery window, bat, spilled necklaces, loupe",
j31="Table of glowing burner phones, tangled chargers, SIM cards",
j2="Stash house, kicked-in steel door, stacks of taped bricks",
j32="Armchair, knife on the armrest, duffel bags, tiny TV",
j35="Basement boxing ring, cash envelope, bloody mouthguard",
j14="Dark sedan, window half down, bullet-marked graffiti wall",
j60="Basement poker table, chips, dentist tools, bowl of dip",
j15="Armoured van, rammed open rear doors, flying bills",
j16="Foggy dock, open container, customs stamp, fat envelope",
j26="Liquor truck, open back, amber crates, silver flask",
j33="Speakeasy bar behind a sliding bookshelf, glowing bottles",
j36="Tattoo den, ink bottles, needles, open ledger of dragons",
j17="Row of shop shutters, each with a cash envelope pinned on",
j34="Van on a border road, cigarette cartons under a tarp",
j37="Empty strip club, gold pole in a spotlight, open wall safe",
j3="Marble bank vault, round door open, duffel bags of cash",
j27="Vault of platinum records, one missing, laser beams",
j38="Pawn shop back office, crystal vial in a caged case",
j61="Hearse, coffin sliding out, taped bricks under the satin",
j18="Wrecked gang hideout, flipped pool table, broken neon",
j19="Chop shop, half-stripped sports cars on lifts, sparks",
j62="Fish market slab, giant tuna, cooler stuffed with cash",
j28="Auction stage, antique pocket watch on a lit pedestal",
j39="Diplomat limo in the rain, open pouch, emerald spider",
j20="Casino vault, towers of chips and cash on a cart",
j40="Rooftop ledge, scoped crossbow, one lit penthouse far away",
j43="Desert fight pit, headlights, diamond grill on a barrel",
j4="Desert cartel warehouse, blown gate, brick pallets inside",
j44="Superyacht deck, speedboat alongside, jewelled egg on velvet",
j63="Evidence room shelves, sealed bags swapped for flour sacks",
j42="Hangar, open crates of rifles and launchers, scales, cash",
j29="Diamond exchange trays, blasted glass, black opal ring",
j45="Senator's library, wall safe behind a portrait, black book",
j21="Flooded underground vault, giant steel door, gold pallets",
j22="Halted army truck on a mountain road, open rocket crates",
j64="Freight train on a high bridge, motorbike on the roof",
j65="Prison cell with chandelier, velvet armchair, rent ledger",
j5="Federal armory, endless rifle racks, hole blown in the wall",
j66="Freighter sinking in black water, burning containers",
j46="Presidential desk, torn flag, war map, helicopter outside",
j23="Gold bar vault, hovering drone, red diamond on a cushion",
j41="Submarine surfaced in fog, open hatch, stacked bricks",
j48="Storm island villa, broken gate, ivory revolver on sand",
j47="World bank bullion hall, gold towers, stalled forklift",
j67="Open-pit diamond mine at night, spiral road, floodlights",
j24="Burning seaside mansion, warship guns in the foreground",
j68="Back room of ballot boxes, shredder, confetti cannon",
j49="Castle hall, torn portraits, black crown on a throne",
j69="Satellite strapped to a flatbed truck, bolt cutters",
j70="Harbor of warships, ring of ship keys on a cash case",
j71="Swiss vault, hundreds of empty open boxes, one tidy chair",
j72="One tank by a small palace, beach towel on the turret",
j73="Desert border fence, bulldozer, giant map with a red line",
j74="Command bunker, dark continent on screens, red button")
I=[('home','lit front stoop'),('missions','target list, knife'),('skills','fist made of chains'),('board','podium of banknotes'),('ego','half bandana mask'),('deal','suitcase of green bags'),('jobs','ski mask on blueprint'),('vegas','roulette wheel'),('facilities','smoking mini factory'),
('inv','car trunk full of gear'),('crew','three men in coats'),('fights','bats and boxing glove'),('cartel','round table, six chairs'),('projects','tower with gold crane'),('settings','three oily gears'),('strength','dumbbell of safes'),('toughness','brick wall, flat bullet'),('charisma','silver mic with rose'),
('swag','giant mirrored sunglasses'),('power','upright giant bullet'),('defense','scratched steel riot door'),('attack','slingshot, grenade pin'),('dope','taped brick on a scale'),('heat','police siren in fog'),('clinic','battered first aid box'),('shield','rocking chair with shotgun'),('item_revolver','snub steel revolver, wood grip')]
# Later sheets, each exactly one picture
X=[('Gifts and cartel base',[('ico_gift_cash','fat envelope, green bow'),('ico_gift_dope','brown paper bag, green bow'),('ico_gift_gear','steel toolbox, green bow'),('ico_gift_soup','steaming soup pot, bow'),('ico_gift_word','gold megaphone, green bow'),('ico_gift_pack','shoebox of cash, green bow'),('ico_walls','sandbag wall, barbed wire'),('ico_war','war map with knives'),('ico_rooms','steel bunk beds')]),
('Storage 1',[('item_shoe','sneaker, hollow sole'),('item_jeans','jeans, secret pocket'),('item_backpack','worn black backpack'),('item_gymbag','old gym bag'),('item_trunk','car trunk, false floor'),('item_stash','small boarded-up house'),('item_containers','three stacked containers'),('item_warehouse','brick warehouse'),('item_distcenter','loading hall with trucks')]),
('Storage 2 and cartel leagues',[('item_hub','crane over container trains'),('item_terminal','rail and truck terminal'),('item_port','huge harbor, cargo ship'),('ico_league0','rusty iron badge'),('ico_league1','brass badge, brick'),('ico_league2','silver badge, skyline'),('ico_league3','gold badge, eagle'),('ico_league4','platinum badge, compass'),('ico_league5','emerald badge, globe')])]
W=[('Cartel war 1',[('war_ready','Dark garage, men around a map on a car hood, guns laid out in rows'),('war_won','Rival clubhouse, doors blown open, crew loading bags of cash into a van')]),
('Cartel war 2',[('war_lost','Empty clubhouse vault, burnt chairs, one man sitting on the steps, head down'),('war_tribute','Briefcase of cash slid across a long table to a gloved hand, rivals watching')])]
O=[('held','Suited man dusting off his jacket, beaten attackers and bats on the alley floor'),('beaten','Man slumped on a wet brick wall, tie ripped, pockets inside out, one shoe missing'),('ran','Man vaulting a backyard fence, startled dog, banknotes flying from his pockets'),('boss','Coat laid over an empty leather throne in a wrecked luxury office'),
('paid','Fat envelope sliding to a police officer\'s hand under a cafe table'),('walked','Man in a good coat strolling out of a police station at dawn'),('jail','Bare cell, orange uniform on a bunk, a hand on the bars'),('search','Suitcase emptied on a steel table, gloved hands holding up a sock, proud sniffer dog'),
('audit','Agents in grey carrying out the safe, only a calculator left on the floor'),('raid','Empty raided warehouse, doors blown off, evidence tape, one lonely shelf'),('robbed','Ransacked apartment, kicked-in door, empty safe, boot print on the sofa'),('defended','Dented front door still shut, dropped crowbars and one sneaker on the mat')]
# Cartel faces (animals dressed like bosses), graffiti emblems, walls
A="Match attached style: photoreal boss portraits, chest-up, near-black, green rim light. 1024x1024: 3x3 grid, thin green dividers. Animal heads on human bodies, serious. No text."
Z="1024x1024: 3x3 grid, thin green dividers. One spray-paint graffiti emblem per cell, thick outline, drips, bright colors, pure black background. No letters, no wall."
Y="Match attached style. 1024x1024: 3 stacked panels, thin green dividers. Flat brick wall seen straight on at night, middle empty. No people, no text, no graffiti."
K=[('Cartel faces 1',[('pigeon','pigeon, tracksuit'),('rat','rat, leather coat'),('bulldog','bulldog, gold chain'),('crow','crow, black suit'),('goat','goat, fur coat'),('rooster','rooster, red silk shirt'),('scorpion','hooded man, scorpion on shoulder'),('cobra','cobra, white suit'),('hyena','hyena, loud shirt')]),
('Cartel faces 2',[('wolf','wolf, grey overcoat'),('shark','shark, navy suit'),('boar','boar, tank top'),('gorilla','gorilla, pinstripes'),('bull','bull, nose ring, vest'),('panther','panther, velvet jacket'),('kraken','octopus, captain coat'),('dragon','dragon, gold robe'),('lion','lion, white fur coat')])]
T=[('can','spray can with a grin'),('boombox','boombox'),('sneakers','sneakers hanging on a wire'),('skull_rose','skull biting a rose'),('burning_bill','burning banknote'),('teddy','angry teddy with a bat'),('ghost','ghost in a cap'),('robot','robot cop'),('angel','angel with brass knuckles')]
def chunk(l,n):return [l[i:i+n] for i in range(0,len(l),n)]
F=['j0','j50','j51','j100','j101','j102'];J.sort(key=lambda j:(j[1],F.index(j[0]) if j[0] in F else 9));assert not [j for j in J if j[0] not in S]
DONE=set(__import__('re').findall(r"'(\w+)'",open(os.path.join(R,'art','list.js')).read().split('var ART=')[1]));left=[0]
out=['# Art prompts','Every prompt is 400 characters or less. Attach the matching picture from `tools/refs/` each time: the prompt relies on it for the style. Send sheets back whole, no cutting needed.\n'];longest=0;plain=[]
def sheet(t,ref,head,rows,kind,ids,lab=None):
    global longest
    if all(i in DONE for i in ids):return
    left[0]+=1
    p=head+'\n'+'\n'.join((lab[k]+': ' if lab else f'{k+1}. ')+r for k,r in enumerate(rows));assert len(p)<=MAX,(t,len(p),p);longest=max(longest,len(p))
    plain.append((t,ref,p));out.append(f'## {t}\nAttach: {ref}.jpg\n```\n{p}\n```\n`python3 tools/cut_sheet.py SHEET {kind} {" ".join(ids)}`\n')
sheet('Boss Alter Egos','bosses',"Same 5 faces and clothes as the attached picture, as sharp portraits. 1024x1024: 3x3 grid, thin green dividers. Chest-up, near-black, green rim light, painterly, no text. Last 4 cells empty.",['elder yakuza, black kimono','kingpin facing us, dark suit','bearded accountant, black suit','grey-bearded don, open collar','commander, headset, green vest'],'grid',['ego_boss_japan','ego_boss_netherlands','ego_boss_egypt','ego_boss_india','ego_boss_venezuela'])
sheet('Your crew, sharp','crew',"Same 6 men, faces and clothes as the attached picture, as sharp portraits. 1024x1024: 3x3 grid, thin green dividers. Chest-up, near-black, green rim light, painterly, no text. Last 3 cells empty.",['street thug, hoodie, fist up','dealer, track jacket','soldier, tactical vest','hitman, suit, silenced pistol','captain, suit, cigar','underboss, grey hair, vest'],'grid',['item_'+k for k in('thug','dealer','soldier','hitman','captain','underboss')])
sheet('Local bosses','alter_egos',P+' Last 3 cells empty.',['skinny man, two phones','old Spaniard, straw hat','tall blond, fur collar','Japanese man, neck tattoo','smiling man, floral shirt','slick man, glass eye'],'grid',['rival_%d'%i for i in range(6)])
for t,c in K:sheet(t,'alter_egos',A,[x[1] for x in c],'grid',['crest_'+x[0] for x in c])
sheet('New dope','icons',G+' Last 7 cells empty.',['open bag of glassy blue-white shards','open bag of neon pink powder, gold spoon'],'grid',['item_crystal','item_tusi'])
sheet('Cartel graffiti','NOTHING, just the prompt',Z,[x[1] for x in T],'grid',['tag_'+x[0] for x in T])
sheet('City walls','jobs',Y,['red brick, one lamp above','dark brick, pipes at the edges','painted brick, peeling green, wet'],'banners',['wall_0','wall_1','wall_2'],['TOP','MIDDLE','BOTTOM'])
for t,c in X:sheet(t,'icons',G,[x[1] for x in c],'grid',[x[0] for x in c])
for t,c in W:sheet(t,'outcomes',C,[x[1] for x in c],'scenes',['out_'+x[0] for x in c])
for i,c in enumerate(chunk(I,9)):sheet(f'Icons {i+1}','icons',G+(' Last cell empty.' if len(c)==8 else f' Last {9-len(c)} cells empty.' if len(c)<9 else ''),[x[1] for x in c],'grid',[x[0] if x[0].startswith('item_') else 'ico_'+x[0] for x in c])
for i,c in enumerate(chunk(O,2)):sheet(f'Outcomes {i+1}','outcomes',C,[x[1] for x in c],'scenes',['out_'+x[0] for x in c])
for i,c in enumerate(chunk(J,3)):sheet(f'Jobs {i+1}: '+', '.join(j[2] for j in c),'jobs',B,[S[j[0]] for j in c],'banners',['job_'+j[0] for j in c],['TOP','MIDDLE','BOTTOM'])
open(os.path.join(R,'ART_PROMPTS.md'),'w').write('\n'.join(out));print(len(J),'jobs',sum(o.startswith('## ') for o in out),'sheets left, longest',longest)

L='='*60
open(os.path.join(R,'NEXT_PROMPTS.txt'),'w').write('REMAINING ART, most needed first. '+str(len(plain))+' sheets.\nFor each one: attach the picture it names, paste the prompt, save the result.\nSave them in the order you made them. No renaming, no cutting.\n'+''.join(f'\n\n{L}\n{i+1}. {t}\nATTACH: {ref if ' ' in ref else ref+'.jpg'}\n{L}\n\n{p}\n' for i,(t,ref,p) in enumerate(plain)))
