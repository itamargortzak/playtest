/* EIGHT TROPHIES that used to be alpha gifts. Same pictures, new names, and now you have to earn them.
   prog() returns [how far you are, how far you need to get]. */
[ // item, name, attack, defense, influence, story | mission: name, how, cash, xp, difficulty, prog
 ['pt_quarter','The Honest Quarter',5,5,40,'Your tip from the garbage truck guys, still taped to the note. The only clean money you ever made.','Honest Work, Honest Pay','Work 25 garbage truck shifts.',2500,3000,'Easy',function(){return [G.honestShifts||0,25];}],
 ['pt_moneybag','Lunch Money',10,10,90,'You were broke enough that somebody gave you their lunch money. Now you frame it.','Rock Bottom','Go so broke that an old friend has to bail you out.',5000,8000,'Medium',function(){return [G.lastFront?1:0,1];}],
 ['pt_lanyard','Banned For Life Pass',20,20,160,'The casino printed it so every guard knows your face. You had it signed.','Not Welcome','Win so much that the casino throws you out.',50000,20000,'Medium',function(){return [G.bounced||0,1];}],
 ['pt_speedrun','Fastest Shoes In The District',60,40,300,'The police league hands it out every year. You were not at the ceremony. You were running.','Cardio','Outrun the police 10 times.',120000,60000,'Hard',function(){return [G.outran||0,10];}],
 ['pt_plaque','The Judge\'s Toupee',40,120,450,'He lost it laughing at your alibi. Mounted, with respect.','Objection','Talk your way out of 15 busts.',250000,120000,'Hard',function(){return [G.talked||0,15];}],
 ['pt_hardhat','Diamond Hard Hat',50,200,700,'Safety first. Second is looking expensive.','Six Of Everything','Run all six facilities at level 5 or higher.',1500000,400000,'Hard',function(){return [FACILITIES.filter(function(f){var s=(G.facilities||{})[f.id];return s&&s.level>=5;}).length,6];}],
 ['pt_boxing','One-Eyed Champ',250,80,900,'Undefeated, mostly because nobody wants to look it in the eye.','Hundred And Oh','Win 100 fights.',1000000,500000,'Hard',function(){return [G.wins||0,100];}],
 ['pt_bowtie','The Architect\'s Bowtie',120,120,1200,'He drew all your buildings and none of the exits. Kept the tie as payment.','Master Builder','Finish the second stage of all five projects.',6000000,2000000,'Legend',function(){return [['p1','p2','p3','p4','p5'].filter(function(p){return ((G.projects||{})[p]||0)>=2;}).length,5];}]
].forEach(function(a){var t=SPECIAL_ITEMS[a[0]];t.name=a[1];t.atk=a[2];t.def=a[3];t.inf=a[4];t.desc=a[5];
  MISSIONS.push({id:'t_'+a[0].slice(3),name:a[6],desc:a[7],type:'goal',target:1,reward:{cash:a[8],xp:a[9],item:a[0]},diff:a[10],prog:a[11]});});
