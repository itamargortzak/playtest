"""Writes ART_PROMPTS.md. Edit a scene here and run it again. Every prompt must stay within 400 characters, spaces included."""
import json,subprocess,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');MAX=400
J=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync('data/config.js','utf8'),c);const s=fs.readFileSync('core/economy.js','utf8');const a=s.slice(s.indexOf('[ // id, level, name'),s.indexOf('].forEach(function(a){var j={id:a[0]')+1);const x=vm.runInContext('('+a+')',c);console.log(JSON.stringify(vm.runInContext('JOBS',c).map(j=>[j.id,j.id=='j41'?30:j.lvl,j.name]).concat(x.map(a=>[a[0],a[1],a[2]]))))"],cwd=R))
B="Match attached style. 1024x1024: 3 stacked 3:1 banners, thin green dividers. Near-black, neon-green rim light, photoreal, no text. Subject right, left 40% black."
P="Match attached style. 1024x1024: 3x3 grid, thin green dividers. Adult crime-boss portraits, chest-up, near-black, green rim light, no text."
G="Match attached style. 1024x1024: 3x3 grid, thin green dividers. One bold object per cell, near-black, green rim light, no text."
C="Match attached style. 1024x1024: 2 stacked 2:1 banners, thin green divider. Near-black, neon-green rim light, photoreal, no text, no gore. Top-right corner dark."
S=dict(
j0="Old garbage truck working a wet street at dawn, man in orange vest",
j50="Hooded lookout under a streetlight, police car far away",
j51="Man on a scooter with a black duffel bag crossing town at night",
j100="Alley at night, bat on a brick wall, lost tourist in the distance",
j101="Busy bus station, hand lifting a wallet from a coat pocket",
j102="Neon liquor store at night, nervous man in a cap at the door",
j1="Corner store, smashed cash register, two robbers running out",
j11="Parked car, window down, bat on the hood, ignition wires hanging",
j30="Back room press printing green bills, money on a washing line",
j12="Man walking alone in an underpass, three men with bats waiting",
j13="Packed night market, four thieves lifting wallets and watches",
j25="Jewellery shop window at night, bat resting on the glass",
j31="Table covered in lit burner phones, two men packing them",
j2="Stash house door ajar, light on stacked taped parcels",
j32="Man asleep in an armchair, knife on lap, guarding duffel bags",
j35="Underground boxing ring, boxer on a stool handed an envelope",
j14="Dark sedan creeping past a graffiti corner, back window down",
j60="Basement poker table, six scared dentists, chips and a bowl of dip",
j15="Armoured van boxed in on a bridge by two black cars, bills flying",
j16="Foggy docks, customs officer shaking hands, crane with a container",
j26="Liquor truck on a dark roadside, open door, glowing bottles",
j33="Secret bar behind a sliding bookshelf, doorman peeking out",
j36="Quiet tattoo den, open ledger of dragon drawings on a table",
j17="Row of small shops, suited man collecting an envelope",
j34="Night border road, two vans stacked with cigarette cartons",
j37="Empty strip club, gold pole in a spotlight, open wall safe",
j3="Marble bank hall, three masked robbers walking to an open vault",
j27="Vault of platinum records, one missing, laser beams in smoke",
j38="Cluttered pawn shop office, crystal vial in a locked case",
j61="Hearse behind a funeral home, coffin sliding out, hidden parcels",
j18="Wrecked gang hideout, broken neon, five calm men in the doorway",
j19="Chop shop, half-dismantled sports cars, grinder sparks",
j62="Fish market before dawn, suited men, tuna, cooler full of cash",
j28="Black-tie auction, pocket watch on a lit stand, masked guest",
j39="Diplomat limousine blocked by an SUV, open pouch, emerald spider",
j20="Casino vault, masked crew stacking chips and cash on a cart",
j40="Motorbike rider with a crossbow, watching one lit penthouse",
j43="Desert fight circle lit by headlights, diamond grill on a barrel",
j4="Desert cartel warehouse at night, armed crew and vans at the gate",
j44="Lit superyacht at night, black speedboat gliding to its stern",
j63="Police evidence room, men in uniform swapping bags for flour",
j42="Hangar, two gangs over open rifle crates, broker in white suit",
j29="Diamond exchange behind glass, black opal ring lit from below",
j45="Private library, wall safe behind a painting, small black book",
j21="Underground vault, giant round steel door, pallets of gold bars",
j22="Army convoy on a mountain road at night, crates on last truck",
j64="Freight train on a high bridge, four motorbikes racing beside it",
j65="Prison cell with a chandelier and velvet armchair, guard saluting",
j5="Federal armory, endless rifle racks, hole blasted in the wall",
j66="Freighter sinking in black water, four small boats leaving",
j46="Presidential palace at night, helicopters landing armed soldiers",
j23="Federal gold vault, crew in armor, drone, red diamond on a cushion",
j48="Island villa in a storm, helicopter, ivory revolver on the sand",
j41="Submarine surfacing in moonlit fog, crew passing crates down",
j47="World bank bullion hall, stopped forklifts, walls of gold",
j67="Giant open diamond mine at night, spiral road, helicopters",
j24="Warship shelling a rival's burning seaside mansion at night",
j68="Campaign stage with confetti, ballot boxes stacked backstage",
j49="Old castle hall, dead candles, heavy black crown on a chair",
j69="Satellite winched onto a flatbed truck under the stars",
j70="Harbor of grey warships, admiral handing over a ring of keys",
j71="Swiss vault, all boxes open, sad banker in a fine suit",
j72="Small capital at dawn, man in hawaiian shirt on a tank",
j73="Bulldozers moving a desert border fence, general with a huge map",
j74="Command bunker, wall map of a continent with its lights going out")
E=[('rookie','bruised guy, grey hoodie'),('corner_queen','woman, hoops, puffer'),('deli_guy','big man, deli apron'),('night_driver','racing jacket driver'),('nana','granny, fur, shades'),('dj_blackout','DJ, mirrored visor'),('saint','white suit, rosary'),('madame_v','lady in black veil'),('doctor','shady surgeon'),
('counselor','slick silver lawyer'),('ghost','white silk balaclava'),('tiger_lady','woman with tiger'),('oligarch','fur coat tycoon'),('el_gato','tuxedo, gold cat mask'),('boss_usa','old don, cigar'),('boss_japan','elder in black kimono'),('boss_netherlands','kingpin, tracksuit'),('boss_egypt','thin man, abacus'),
('boss_india','moustache, cream suit'),('boss_venezuela','scarred commander, beret'),('chemist','woman, goggles, blue flask'),('repo_man','huge man, crowbar'),('curator','velvet blazer, monocle, marble bust'),('kingmaker','silver-haired woman behind an empty throne')]
I=[('home','lit front stoop'),('missions','target list, knife'),('skills','fist made of chains'),('board','podium of banknotes'),('ego','half bandana mask'),('deal','suitcase of green bags'),('jobs','ski mask on blueprint'),('vegas','roulette wheel'),('facilities','smoking mini factory'),
('inv','car trunk full of gear'),('crew','three men in coats'),('fights','bats and boxing glove'),('cartel','round table, six chairs'),('projects','tower with gold crane'),('settings','three oily gears'),('strength','dumbbell of safes'),('toughness','brick wall, flat bullet'),('charisma','silver mic with rose'),
('swag','giant mirrored sunglasses'),('power','upright giant bullet'),('defense','scratched steel riot door'),('attack','slingshot, grenade pin'),('dope','taped brick on a scale'),('heat','police siren in fog'),('clinic','battered first aid box'),('shield','rocking chair with shotgun')]
O=[('held','Suited man dusting off his jacket, beaten attackers and bats on the alley floor'),('beaten','Man slumped on a wet brick wall, tie ripped, pockets inside out, one shoe missing'),('ran','Man vaulting a backyard fence, startled dog, banknotes flying from his pockets'),('boss','Coat laid over an empty leather throne in a wrecked luxury office'),
('paid','Fat envelope sliding to a police officer\'s hand under a cafe table'),('walked','Man in a good coat strolling out of a police station at dawn'),('jail','Bare cell, orange uniform on a bunk, a hand on the bars'),('search','Suitcase emptied on a steel table, gloved hands holding up a sock, proud sniffer dog'),
('audit','Agents in grey carrying out the safe, only a calculator left on the floor'),('raid','Empty raided warehouse, doors blown off, evidence tape, one lonely shelf'),('robbed','Ransacked apartment, kicked-in door, empty safe, boot print on the sofa'),('defended','Dented front door still shut, dropped crowbars and one sneaker on the mat')]
def chunk(l,n):return [l[i:i+n] for i in range(0,len(l),n)]
F=['j0','j50','j51','j100','j101','j102'];J.sort(key=lambda j:(j[1],F.index(j[0]) if j[0] in F else 9));assert not [j for j in J if j[0] not in S]
out=['# Art prompts','Every prompt is 400 characters or less. Attach the matching picture from `tools/refs/` each time: the prompt relies on it for the style. Send sheets back whole, no cutting needed.\n'];longest=0
def sheet(t,ref,head,rows,kind,ids):
    global longest
    p=head+'\n'+'\n'.join(f'{k+1}. {r}' for k,r in enumerate(rows));assert len(p)<=MAX,(t,len(p),p);longest=max(longest,len(p))
    out.append(f'## {t}\nAttach: {ref}.jpg\n```\n{p}\n```\n`python3 tools/cut_sheet.py SHEET {kind} {" ".join(ids)}`\n')
for i,c in enumerate(chunk(J,3)):sheet(f'Jobs {i+1}: '+', '.join(j[2] for j in c),'jobs',B,[S[j[0]] for j in c],'banners',['job_'+j[0] for j in c])
for i,c in enumerate(chunk(E,9)):sheet(f'Alter Egos {i+1}','alter_egos',P+(f' Last {9-len(c)} cells empty.' if len(c)<9 else ''),[x[1] for x in c],'grid',['ego_'+x[0] for x in c])
for i,c in enumerate(chunk(I,9)):sheet(f'Icons {i+1}','icons',G+(' Last cell empty.' if len(c)==8 else ''),[x[1] for x in c],'grid',['ico_'+x[0] for x in c])
for i,c in enumerate(chunk(O,2)):sheet(f'Outcomes {i+1}','outcomes',C,[x[1] for x in c],'scenes',['out_'+x[0] for x in c])
open(os.path.join(R,'ART_PROMPTS.md'),'w').write('\n'.join(out));print(len(J),'jobs',sum(o.startswith('## ') for o in out),'sheets, longest',longest)
