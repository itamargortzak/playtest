/* CARTEL LOOKS, bought from the cartel's vault by the boss. [id, name, line, price, league it opens in, colors of the name on the wall]
   The same prices live on the server (dw_looks in server/setup.sql): run tools/looks_sql.py after a change. */
var CRESTS=[
 ['dice','Burning Dice','Every plan you\'ve ever had, in one picture.',0,0],['raven','The Raven','He has the key. Nobody asks to what.',0,0],['scorpion','The Scorpion','You were warned.',0,0],
 ['rose','Dagger and Rose','Flowers for the widow. Included in the price.',750000,0],['cobra','The Cobra','Pays in cash. Bites on credit.',3000000,1],['wolf','The Wolf','Never eats alone.',10000000,1],
 ['bull','The Bull','Red lights make him worse.',50000000,2],['guns','Two Revolvers','One for the argument. One for the apology.',250000000,3],['skull','The Crowned Skull','Everybody bows. Eventually.',1500000000,4]];
var TAGS=[
 ['can','The Can','Classic. Smells like Friday.',0,0,'#fff','#22c55e'],['boombox','Boombox','The whole block hears it.',0,0,'#fde047','#db2777'],['sneakers','Wire Kicks','Somebody walked home barefoot.',250000,0,'#7dd3fc','#1d4ed8'],
 ['skull_rose','Skull and Rose','Romance isn\'t dead. He is.',750000,0,'#fda4af','#9f1239'],['burning_bill','Money to Burn','A hundred, medium rare.',2000000,1,'#fdba74','#b91c1c'],['teddy','Bad Teddy','Hug him and find out.',6000000,1,'#f0abfc','#7e22ce'],
 ['ghost','Night Ghost','Painted in the dark. Seen in the dark.',20000000,2,'#e0f2fe','#0891b2'],['robot','Cop-Bot','Says stop. Never does.',60000000,2,'#bef264','#3f6212'],['angel','Street Angel','Watches the corner. Takes a cut.',250000000,3,'#fff7cc','#ca8a04']];
