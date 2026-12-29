"""Writes PLACE_PROMPTS.txt: ten art sheets for places, dope and cartel faces. No attached picture needed, 400 characters at most each.
Never write 'painterly': it comes back as a comic with ink outlines and tables. IDS names the pieces for tools/cut_sheet.py, in order."""
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
H="1024x1024, 3 stacked panels 1024x341, thin green dividers. Dark crime-game look, real film photo, dark Cyberpunk mood, near-black #030a03, %s, green rim light. Subject center-right, left third dark. No text, no faces."
P=[('USA cities','city_new_york city_los_angeles city_chicago',H%'violet night haze',['Brooklyn Bridge, foggy skyline, wet cobbles','LA hills, palms, city lights, parked lowrider','Chicago elevated train, snow, oil-drum fire']),
('Japan cities','city_tokyo city_osaka city_kyoto',H%'magenta rain',['Tokyo Tower over neon alley, vending machines','Osaka Dotonbori canal, neon in black water','Kyoto Yasaka Pagoda, lantern lane, wet steps']),
('Countryside 1: USA, Japan, Netherlands','place_usa place_japan place_netherlands',H%'moonlit mist',['Monument Valley, desert road, dead gas station','Mount Fuji, still lake, old wooden boathouse','Dutch windmills, foggy canal, tarped boat']),
('Countryside 2: Egypt, India, Venezuela','place_egypt place_india place_venezuela',H%'moonlit haze',['Giza pyramids, amber dunes, half-hidden jeep','Taj Mahal over misty river, crates in rowboat','Angel Falls, black jungle, canoe, oil lamp']),
('Netherlands cities','city_amsterdam city_rotterdam city_the_hague',H%'teal fog',['Amsterdam canal, gabled houses, dark houseboat','Rotterdam Erasmus Bridge, cranes, containers','The Hague Binnenhof on pond, black limousine']),
('Egypt cities','city_cairo city_alexandria city_luxor',H%'amber dust',['Cairo Tower, Nile, bazaar alley with lanterns','Alexandria Qaitbay fortress, waves, crates','Luxor Karnak columns, obelisk, old motorbike']),
('India cities','city_mumbai city_delhi city_kolkata',H%'orange smog',['Mumbai Gateway of India, flooded jetty, taxi','Delhi Red Fort, tangled cables, auto-rickshaw','Kolkata Howrah Bridge, tram rails, yellow taxi']),
('Venezuela cities','city_caracas city_maracaibo city_valencia',H%'humid green night',['Caracas hillside barrio, Avila mountain, stairs','Maracaibo lake bridge, oil derricks, lightning','Valencia bullring, truck yard, yellow lamp']),
('New dope and the Fixer','item_shrooms item_tusi item_xanny item_fixer',"1024x1024, 2x2 grid, thin dark green dividers. Real macro photos of glossy objects floating in a pure black void, high contrast, soft neon green light on the edges, slight 3/4 angle. One object per cell, centered. No surface, no table, no drawn outlines, no illustration, no text.",['three magic mushrooms','heap of hot-pink powder','one white bar pill, grooved','worn burner flip phone']),
('Cartel emblems','crest_skull crest_cobra crest_scorpion crest_rose crest_wolf crest_guns crest_dice crest_raven crest_bull',"1024x1024, 3x3 grid, thin green dividers. Cartel emblems, aged gold and black steel, engraved, real macro photo, floating in pure black, high contrast, soft green edge light. Bold, centered. No surface, no drawn outlines, no text, no people.",['crowned skull','coiled cobra','scorpion','dagger, rose','wolf head','crossed revolvers','burning dice','raven, key','bull head'])]
L='='*48;out=['TEN SHEETS, most useful first. No pictures to attach. Every prompt is under 400 letters.\nSave every picture the way it comes out. I cut and place them.'];IDS={}
for n,(t,ids,h,rows) in enumerate(P):
    b=h+'\n'+'\n'.join((f'{x}: {r}' for x,r in zip(('TOP','MIDDLE','BOTTOM'),rows)) if len(rows)==3 else (f'{i+1}. {r}' for i,r in enumerate(rows)))
    assert len(b)<=400,(t,len(b));assert len(ids.split())==len(rows);IDS[t]=ids.split();print(n+1,t,len(b));out.append(f'\n{L}\n{n+1}. {t}\n{L}\n\n{b}\n')
open(os.path.join(R,'PLACE_PROMPTS.txt'),'w').write('\n'.join(out))
