/* CARTEL LOOKS, bought from the cartel's vault by the boss. [id, name, line, price, league it opens in, colors of the name on the wall]
   The same prices live on the server (dw_looks in server/setup.sql): run tools/looks_sql.py after a change. */
var CRESTS=[
 ['pigeon','The Pigeon','Cheap, loud, everywhere.',0,0],['rat','The Rat','Nobody likes him. Everybody feeds him.',0,0],['bulldog','The Bulldog','Bites first. Naps after.',0,0],
 ['crow','The Crow','Remembers every face.',250000,0],['goat','The Goat','Will eat the evidence.',500000,0],['rooster','The Rooster','Up at five. So is everybody else.',900000,0],
 ['scorpion','The Scorpion','You were warned.',1500000,1],['cobra','The Cobra','Pays in cash. Bites on credit.',2500000,1],['hyena','The Hyena','Laughs at everything. Especially you.',4000000,1],
 ['wolf','The Wolf','Never eats alone.',8000000,1],['shark','The Shark','Smelled your money from Miami.',15000000,2],['boar','The Boar','Doesn\'t use doors.',25000000,2],
 ['gorilla','The Gorilla','Owns the suit. And the tailor.',45000000,2],['bull','The Bull','Red lights make him worse.',80000000,2],['panther','The Panther','You\'re already in his garden.',200000000,3],
 ['kraken','The Kraken','Every port is his port.',400000000,3],['dragon','The Dragon','Sits on the pile. Counts it twice.',1500000000,4],['lion','The Lion','No introduction needed.',5000000000,4]];
var TAGS=[
 ['can','The Can','Classic. Smells like Friday.',0,0,'#fff','#22c55e'],['boombox','Boombox','The whole block hears it.',0,0,'#fde047','#db2777'],['sneakers','Wire Kicks','Somebody walked home barefoot.',250000,0,'#7dd3fc','#1d4ed8'],
 ['skull_rose','Skull and Rose','Romance isn\'t dead. He is.',750000,0,'#fda4af','#9f1239'],['burning_bill','Money to Burn','A hundred, medium rare.',2000000,1,'#fdba74','#b91c1c'],['teddy','Bad Teddy','Hug him and find out.',6000000,1,'#f0abfc','#7e22ce'],
 ['ghost','Night Ghost','Painted in the dark. Seen in the dark.',20000000,2,'#e0f2fe','#0891b2'],['robot','Cop-Bot','Says stop. Never does.',60000000,2,'#bef264','#3f6212'],['angel','Street Angel','Watches the corner. Takes a cut.',250000000,3,'#fff7cc','#ca8a04']];
