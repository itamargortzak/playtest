/* ALTER EGOS: who you are to everybody else. Looks only, no stats. [id, name, line, how to get it, stand-in picture]
   how: {free:1} | {lvl,cost} | {boss:country} | {test,need} . Jail can't take them. */
var EGOS=[
 ['rookie','The Rookie','First day. Already late.',{free:1},'thug'],
 ['corner_queen','Corner Queen','She was here before the corner was.',{free:1}],
 ['deli_guy','The Deli Guy','Knows everybody. Has never sold a sandwich.',{free:1}],
 ['night_driver','Night Driver','Doesn\'t talk. Doesn\'t signal.',{free:1},'dealer'],
 ['nana','Nana','Nobody searches Nana.',{lvl:3,cost:25000}],
 ['dj_blackout','DJ Blackout','One song. Four hours. No refunds.',{lvl:6,cost:75000}],
 ['saint','The Saint','White suit, clean hands, terrible friends.',{lvl:10,cost:250000}],
 ['madame_v','Madame V','She already knows how this ends.',{lvl:14,cost:800000}],
 ['doctor','The Doctor','Not a doctor.',{lvl:18,cost:2500000}],
 ['counselor','The Counselor','Bills by the minute. Smiles by the hour.',{lvl:24,cost:8000000},'captain'],
 ['ghost','The Ghost','You didn\'t see him. That was the good outcome.',{lvl:30,cost:25000000},'hitman'],
 ['tiger_lady','Tiger Lady','The tiger is friendly. She isn\'t.',{lvl:36,cost:80000000}],
 ['oligarch','The Oligarch','Owns the boat. Owns the sea around it.',{lvl:42,cost:250000000}],
 ['el_gato','El Gato','Nine lives. Used seven.',{lvl:50,cost:1000000000}],
 ['boss_usa','The Don','Took it from Tony Calabrese.',{boss:'usa'}],
 ['boss_japan','The Oyabun','Bow first. Ask later.',{boss:'japan'}],
 ['boss_netherlands','The Kingpin of Amsterdam','Penthouse, canal view, no neighbors left.',{boss:'netherlands'}],
 ['boss_egypt','The Accountant','He counted you already.',{boss:'egypt'}],
 ['boss_india','The Right Hand','The left one signs the papers.',{boss:'india'}],
 ['boss_venezuela','El Comandante','Retired from the army. The army hopes.',{boss:'venezuela'}],
 ['chemist','The Chemist','Six labs and zero diplomas.',{need:'Build all six facilities',test:function(){return Object.keys(G.facilities||{}).length>=6;}}],
 ['repo_man','The Repo Man','If it moves, it was yours.',{need:'Win 50 fights',test:function(){return (G.wins||0)>=50;}},'soldier'],
 ['curator','The Curator','It belongs in a museum. His.',{need:'Own 30 different trophies',test:function(){return Object.keys(SPECIAL_ITEMS).filter(function(k){return G.inv[k]>0;}).length>=30;}}],
 ['kingmaker','The Kingmaker','Doesn\'t sit on the chair. Owns the chair.',{need:'Fight 20 cartel turf wars',test:function(){return !!G.cartel&&G.cartel.wars>=20;}},'underboss']
].map(function(a){return {id:a[0],name:a[1],line:a[2],how:a[3],stand:a[4]};});
