"""Writes PLACE_PROMPTS.txt: the ten art sheets for places, dope and cartel faces. They need no attached picture.
Every sheet comes as a full prompt (400 words at most) and a short one (400 characters at most). IDS says how tools/cut_sheet.py names the pieces, top to bottom."""
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def place(light,rows,kind):
    return f"""Create one square image, 1024x1024, made of three wide panoramic scenes stacked on top of each other. Each scene is the full width and exactly one third of the height. Separate them with thin, solid, bright green horizontal lines.

LOOK: photoreal night scenes for a gritty crime game, like stills from an expensive film. Deep near-black shadows, haze, wet or dusty ground, a little film grain. The main light is {light}, with a faint neon-green glow catching a few edges. {kind} Dark and tense, never a postcard.

COMPOSITION, the same in all three: a wide shot from low eye level. The landmark stands right of center, large, complete and easy to recognize, with some sky above it. The left third falls away into darkness with almost no detail. In the foreground there is a quiet, half-hidden spot where a deal could happen, and the bottom edge is dark.

"""+'\n\n'.join(f'{p}: {t}' for p,t in zip(('TOP','MIDDLE','BOTTOM'),rows))+"""

AVOID: people, faces, readable text, letters, logos, flags, daylight, cartoon style, white borders, and scenes that run into each other."""
def short(light,rows): return f"3 wide scenes stacked in one square, thin green lines between. Photoreal gritty film still, night, near-black, haze, {light}. Landmark right, left third dark. No people, no text.\n"+'\n'.join(f'{p}: {t}' for p,t in zip(('TOP','MIDDLE','BOTTOM'),rows))
CITY='These are cities: dense, layered, lit windows, steam and reflections.'
LAND='This is open country outside the cities: huge sky, distance, hardly any light, and the feeling that nobody will hear you.'
S=[
('Countryside 1: USA, Japan, Netherlands',['place_usa','place_japan','place_netherlands'],LAND,'cold moonlight, tinted violet at the top, magenta in the middle and teal at the bottom',[
 'Rural USA. Monument Valley, its red sandstone buttes black against a violet sky full of stars. An empty two-lane desert highway runs toward them. In the foreground a dead gas station with one flickering lamp and a parked pickup truck with its headlights off.',
 'Rural Japan. Mount Fuji with a snowy peak under a magenta-tinted moon, mirrored in a still lake. Low mist over dark tea fields and bamboo. In the foreground an old wooden boathouse with one paper lantern and a small boat tied to a short pier.',
 'Rural Netherlands. A row of old wooden windmills along a straight canal, sails still, fog lying flat over black tulip fields. Teal light on the water. In the foreground a narrow wooden bridge, reeds and a flat boat covered with a tarp.'],
 'moonlight',['USA: Monument Valley, desert road, dead gas station','Japan: Mount Fuji over a misty lake, boathouse','Netherlands: windmills, foggy canal, tarped boat']),
('Countryside 2: Egypt, India, Venezuela',['place_egypt','place_india','place_venezuela'],LAND,'moonlight and small fires, tinted amber at the top, orange in the middle and green at the bottom',[
 'Rural Egypt. The three pyramids of Giza from the open desert, amber haze and blowing sand around them, one dim campfire far away. In the foreground tire tracks in the sand, a few palms and an old jeep half hidden behind a dune.',
 'Rural India. The Taj Mahal seen from across the river Yamuna, pale and ghostly in orange mist. Wide mudbanks, tall reeds, smoke from a distant fire. In the foreground an empty wooden rowing boat and stacked crates under a cloth.',
 'Rural Venezuela. Angel Falls dropping from a giant flat-topped mountain into black jungle, clouds glowing faintly green from lightning behind them. In the foreground a muddy river bend, a wooden canoe and a hidden dirt airstrip marked by two oil lamps.'],
 'moonlight, haze',['Egypt: Giza pyramids, dunes, hidden jeep, amber','India: Taj Mahal over a misty river, boat, orange','Venezuela: Angel Falls, jungle, canoe, green']),
('USA cities: New York, Los Angeles, Chicago',['city_new_york','city_los_angeles','city_chicago'],CITY,'violet and cold blue',[
 'New York. The Brooklyn Bridge from under its stone tower, cables fanning up into fog, the lit Manhattan skyline with the Empire State Building behind it. In the foreground a wet cobblestone street, a steaming manhole and a loading dock with a half-open shutter.',
 'Los Angeles. The city from a dark hillside: an endless grid of lights under a violet haze, tall thin palm trees, and the white hillside sign far up on the ridge, too distant and blurred to read. In the foreground a cracked parking lot, a chain-link fence and a parked lowrider.',
 'Chicago. Elevated train tracks on rusty steel legs with a train passing in a streak of light, the black Willis Tower with its two antennas behind. Snow and slush, blue light. In the foreground the dark space under the tracks, a burning oil drum and a closed diner.'],
 'violet-blue light',['New York: Brooklyn Bridge, skyline, wet cobbles','Los Angeles: hill view, city lights, palms, lowrider','Chicago: elevated train, Willis Tower, snow, oil drum']),
('Japan: Tokyo, Osaka, Kyoto',['city_tokyo','city_osaka','city_kyoto'],CITY,'magenta and deep red neon',[
 'Tokyo. Tokyo Tower glowing red above a canyon of narrow buildings covered in blurred neon signs that cannot be read. Heavy rain, reflections everywhere. In the foreground a tiny back alley with vending machines, tangled cables and a side door under a single red lamp.',
 'Osaka. The Dotonbori canal, both sides stacked with bright abstract neon shapes and huge glowing food decorations, all mirrored in black water. Osaka Castle small and lit on the horizon. In the foreground a low stone quay under a bridge and a moored delivery boat.',
 'Kyoto. A steep stone lane of old dark wooden townhouses leading up to the five-storey Yasaka Pagoda, black against a magenta sky. Paper lanterns, light mist, quiet and old. In the foreground wet stone steps, a sliding door slightly open and a covered handcart.'],
 'magenta neon, rain',['Tokyo: Tokyo Tower, neon alley, vending machines','Osaka: Dotonbori canal, neon mirrored in water','Kyoto: Yasaka Pagoda, lantern lane, wet steps']),
('Netherlands: Amsterdam, Rotterdam, The Hague',['city_amsterdam','city_rotterdam','city_the_hague'],CITY,'teal with small warm windows',[
 'Amsterdam. A curved canal lined with tall, narrow, leaning gabled houses, an arched bridge outlined with small lights, one window glowing red. Everything reflected in black water. In the foreground a houseboat with its curtains closed, and bicycles chained to the railing.',
 'Rotterdam. The white Erasmus Bridge with its single bent pylon, modern glass towers, and harbor cranes behind. Teal fog on the wide river. In the foreground a container yard with stacked steel boxes, puddles, and one container door standing slightly open.',
 'The Hague. The medieval Binnenhof palace standing straight out of a still pond, its old towers lit from below, with dark modern skyscrapers right behind it. Rain on the water. In the foreground bare trees, a park bench with a briefcase left on it and a black government car.'],
 'teal light, fog',['Amsterdam: canal, gabled houses, bridge, houseboat','Rotterdam: Erasmus Bridge, cranes, containers','The Hague: Binnenhof on its pond, towers, black car']),
('Egypt: Cairo, Alexandria, Luxor',['city_cairo','city_alexandria','city_luxor'],CITY,'warm amber through dust',[
 'Cairo. The Nile at night with the slim lattice Cairo Tower rising above hotels and packed rooftops covered in satellite dishes, amber smog over everything. In the foreground a narrow bazaar alley with hanging brass lanterns, rolled carpets and a shutter pulled halfway down.',
 'Alexandria. The Citadel of Qaitbay, a square pale sea fortress, standing at the end of a stone breakwater with storm waves breaking over it. The curved seafront and its old hotels glow behind. In the foreground fishing boats pulled ashore, nets and wooden crates on wet stone.',
 'Luxor. The giant carved columns of Karnak temple lit from below in amber, one tall obelisk against the stars, palm trees and the Nile with a dark sailing boat behind. In the foreground broken stone blocks, a dusty path and an old motorbike with a loaded sidecar.'],
 'amber light, dust',['Cairo: Cairo Tower, Nile, lantern alley','Alexandria: Qaitbay sea fortress, waves, boats','Luxor: Karnak columns, obelisk, old motorbike']),
('India: Mumbai, Delhi, Kolkata',['city_mumbai','city_delhi','city_kolkata'],CITY,'orange and hot pink through smog',[
 'Mumbai. The Gateway of India, a great stone arch on the waterfront, with the domed Taj hotel beside it and glass towers behind in the monsoon haze. In the foreground a flooded jetty, small wooden boats, a black and yellow taxi and crates under a blue plastic sheet.',
 'Delhi. The massive red sandstone walls and gate towers of the Red Fort glowing through thick orange smog. In front of it an old city street with a wild tangle of electric cables overhead. In the foreground a parked auto-rickshaw, closed market shutters and a small smoky food stall.',
 'Kolkata. The huge steel Howrah Bridge, a dark web of girders over the river Hooghly, lit from below. Old crumbling colonial buildings along the bank. In the foreground wet tram tracks, a parked yellow round-shaped taxi, a hand-pulled cart and steam from an empty tea stall.'],
 'orange light, smog',['Mumbai: Gateway of India, jetty, black-yellow taxi','Delhi: Red Fort in smog, cables, auto-rickshaw','Kolkata: Howrah Bridge, yellow taxi, tram tracks']),
('Venezuela: Caracas, Maracaibo, Valencia',['city_caracas','city_maracaibo','city_valencia'],CITY,'green and sodium yellow, humid',[
 'Caracas. Steep hillsides covered with thousands of small stacked brick houses, each with a tiny light, and the dark wall of the Avila mountain above. An unfinished concrete skyscraper stands among the towers. In the foreground a narrow staircase alley, water tanks and a parked dirt bike.',
 'Maracaibo. The very long Rafael Urdaneta bridge crossing a black lake, oil derricks standing in the water, and a huge silent lightning storm lighting the clouds green. In the foreground a wooden fishing pier, oil drums, coiled rope and a fast motorboat under a tarp.',
 'Valencia in Venezuela. The big round concrete Monumental bullring, empty, with floodlights in the mist, green hills and factory chimneys behind it. In the foreground a rough truck yard with a parked cargo truck, stacked tires, mango trees and one yellow street lamp.'],
 'green light, humid',['Caracas: hillside barrio lights, Avila mountain','Maracaibo: long lake bridge, oil derricks, lightning','Valencia Venezuela: round bullring, truck yard']),
]
DOPE=['a taped clear bag of green cannabis buds','a small sheet of colorful blotter squares','a bag of white-blue crystals','a handful of round purple pills with a stamped smiley','a red poppy flower beside a dark resin block','a taped white powder brick with one corner cut open','a paper bag spilling dried brown mushrooms with pale stems','an open bag of neon pink powder with a tiny gold spoon','an orange pharmacy bottle tipped over, long white tablets spilling out']
FACE=['pigeon in a purple tracksuit and gold chain','rat in a long black leather coat','bulldog in a tight polo shirt with a thick gold chain','crow in a sharp black suit and thin tie','goat in a heavy fur coat','rooster in an open red silk shirt','hyena in a loud tropical shirt','king cobra in a cream white suit','wolf in a grey wool overcoat']
full=[(t,ids,place(l,rows,k),short(sl,sr)) for t,ids,k,l,rows,sl,sr in S]
num=lambda a:'\n'.join(f'{i+1}. {x}' for i,x in enumerate(a))
full.append(('All nine kinds of dope',['item_'+x for x in('weed','acid','speed','x','opium','cocaine','shrooms','tusi','xanny')],"""Create one square image, 1024x1024: a grid of 3 columns and 3 rows, nine equal square cells separated by thin, solid, bright green lines. These are inventory icons for a fictional crime game, and all nine must look like one matching set.

LOOK: photoreal game props, sharp and slightly glossy, on a plain near-black background with no table or floor. A soft light from above, and a thin neon-green rim light around the edge of every object.

COMPOSITION: one object per cell, centered, seen from slightly above, filling about 80 percent of the cell with nothing cut off. Bold, simple shapes that can still be recognized when the icon is as small as a fingernail. Each one has its own strong main color.

CELLS, left to right, top to bottom:
"""+num(DOPE)+"\n\nAVOID: hands, people, text, letters, labels, logos, extra objects, light backgrounds and cartoon style.","3x3 grid of game icons, thin green lines between. Photoreal glossy props, black background, neon-green rim light, one centered per cell. No text, no hands.\n"+num(['bag of green buds','colorful blotter sheet','bag of blue-white crystals','purple smiley pills','red poppy, dark resin','cut white brick','dried mushrooms','pink powder, gold spoon','pill bottle, white tablets'])))
full.append(('Cartel faces',['crest_'+x for x in('pigeon','rat','bulldog','crow','goat','rooster','hyena','cobra','wolf')],"""Create one square image, 1024x1024: a grid of 3 columns and 3 rows, nine equal square portraits separated by thin, solid, bright green lines. Each one is the face of a crime cartel in a gritty game.

LOOK: photoreal and cinematic, like expensive film portraits. Real animal heads on human bodies in human clothes, with real fur, feathers, scales and fabric. Near-black background, one soft light from the side, and a neon-green rim light along the shoulders and head. They take themselves completely seriously, and that is what makes them funny.

COMPOSITION: chest-up, facing the camera or turned slightly, the head large and centered with a little space above it. Same distance and same light in all nine. Each one has a different silhouette, so it can be told apart when very small.

PORTRAITS, left to right, top to bottom:
"""+num(FACE)+"\n\nAVOID: text, letters, logos, weapons, smiling, cartoon style, famous characters and bright backgrounds.","3x3 grid of portraits, thin green lines between. Photoreal animal-headed crime bosses, chest-up, black background, neon-green rim light, dead serious. No text.\n"+num(['pigeon, purple tracksuit','rat, leather coat','bulldog, gold chain','crow, black suit','goat, fur coat','rooster, red silk shirt','hyena, tropical shirt','cobra, white suit','wolf, grey overcoat'])))
L='='*64;out=['TEN SHEETS, most useful first. No pictures to attach.\n','Each one comes twice: FULL (under 400 words) and SHORT (under 400 letters).','Use FULL. If your tool cuts it off, use SHORT.','Save every picture the way it comes out. I cut and place them.\n']
order=[2,3,0,1,4,5,6,7,8,9]
for n,i in enumerate(order):
    t,ids,a,b=full[i];w=len(a.split());assert w<=400 and len(b)<=400,(t,w,len(b));print(n+1,t,w,'words /',len(b),'letters')
    out.append(f'\n{L}\n{n+1}. {t.upper()}\n{L}\n\n----- FULL -----\n\n{a}\n\n----- SHORT -----\n\n{b}\n')
open(os.path.join(R,'PLACE_PROMPTS.txt'),'w').write('\n'.join(out));IDS={full[i][0]:full[i][1] for i in order}
