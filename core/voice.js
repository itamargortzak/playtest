/* STREET VOICE: every short popup line in one place. Each entry is [title, text, button].
   Add or edit freely; one is picked at random. {x} parts are filled in by the game. */
var VOICE={
 negative:[
  ["You Good, Homie?","You tried to move a negative amount. That's not a deal, that's a cry for help. Go drink some water.","I'm Good"],
  ["Who Hurt You?","Less than nothing? Your plug stared at you for a full minute, then called your mother.","Don't Call Her"],
  ["Sampling The Product","Minus how many? Rule number one, champ: never get high on your own supply.","I'm Sober, I Swear"],
  ["Street Math","Even the corner kid who dropped out in third grade knows you can't count backwards into a bag.","Recount"],
  ["Sit Down A Second","The whole block heard you order negative product. Somebody's auntie is bringing you soup.","Accept The Soup"],
  ["That Ain't A Number","You're arguing with a dealer about an amount that doesn't exist. He's not mad. He's worried.","Walk It Off"]],
 zero:[
  ["Zero Of What?","You came all this way to buy nothing. Beautiful. Poetic. Get out of the way.","My Bad"],
  ["Window Shopping","This ain't a museum. Pick a real number or let the next man through.","Alright, Alright"]],
 half:[
  ["Half A What?","We sell whole ones. You want half, find a friend with a knife.","Whole Ones, Got It"],
  ["Point Five?","You want change back too? This is a corner, not a bank.","Round It Up"]],
 waiting:[
  ["Shelf's Empty","You bought every last {x}. The truck is {m} min out, and staring at the door won't make it come faster.","I'll Be Back"],
  ["Shipment's On The Road","No {x} till the next drop. {m} min. The driver stops for nobody except tacos.","Respect The Tacos"],
  ["Ain't Got It","You cleaned me out of {x} and now you're back? {m} min. Go rob somebody, pass the time.","Good Idea"]],
 low:[
  ["Slow Down, Rambo","Only {n} left in this shipment. What are you planning, a war? Don't answer that.","Take What's Left"],
  ["That's All I Got","{n} left on the shelf. The rest is on a boat with a captain who don't answer his phone.","Fine"]],
 soldout:[
  ["Cleaned Out","You took the last {x} off the wall. Next shipment in {m} min.{s}","Pleasure Doing Business"],
  ["Nothing Left But Dust","The guy behind the counter is selling you his chair next. More {x} in {m} min.{s}","Keep The Chair"]],
 surge:[" And word got out somebody's buying like the world is ending, so the price just went up. That somebody is you."],
 broke:[
  ["Pockets On Empty","That's {x}. You got lint, a lighter and a dream.","Go Make Money"],
  ["Your Card Declined","He wants {x}. You offered him your word. He laughed, then stopped laughing.","Back Up Slowly"]],
 badbet:[
  ["The Dealer Blinked","You tried to bet less than nothing. The pit boss is asking if there's somebody he can call for you.","Nobody. I'm Fine"],
  ["Are You Alright, Sir?","Negative chips. The whole table went quiet. An old lady slid you her mints.","Take A Mint"],
  ["House Rules","You can't bet money the casino owes you in your head.","Worth A Shot"]],
 minbet:[
  ["Big Spender","The table minimum is $10. The cocktail napkin costs more than your bet.","Dig Deeper"],
  ["Ten Dollars, Champ","Minimum's $10. This is a casino, not a wishing well.","Fine, Ten"]],
 turfhot:[
  ["Block's Still Hot","You already bled on {x} today. Cops on every roof. Try again in {h}h.","Lay Low"],
  ["Let It Breathe","{x} still has chalk on the sidewalk. Give it {h}h.","Give It Time"]],
 turfwin:[
  ["{x} Is Yours","They ran out the back door and left the music on. 5% off every time you buy in {x}.","Turn It Up"],
  ["New Management","{x} woke up under a new name. Yours. Plug cuts you 5% off there from now on.","Collect Respect"]],
 turfheld:[["Still Standing","They came for {x}. They left without shoes. The block stays yours.","Keep The Shoes"]],
 turfloss:[
  ["Sent Home Early","{x} was ready for you. You showed up like it was a barbecue.","Regroup"],
  ["Wrong Block","You kicked the door in {x}. The door kicked back.","Limp Away"]],
 turflost:[["{x} Fell","They took {x} back while your guys were arguing about pizza toppings.","Never Again"]],
 awayhit:["{n} came through and walked off with {x}.","{n} kicked your door in. {x} gone. He used your bathroom too.","{n} caught your boys sleeping and took {x}."],
 awayheld:["{n} tried you. Your boys sent him home barefoot.","{n} came by, saw the hardware and remembered he had a dentist appointment.","{n} swung. {n} missed. {n} ran."],
 awaytail:[" The bank and vault are untouched. Payback pays double, you'll find them in Fights."],
 layoff:[["Leave The Man Alone","You hit {n} twice today. At this point it's not business, it's a relationship.","It's Not Like That"]],
 hiding:[["Nobody Home","{n} is hiding at his cousin's place after last time. Give it an hour.","I Can Wait"]],
 rivalwin:[
  ["Run Your Pockets","{n} gave up {x} and a very nice watch. You kept both.","Check The Time"],
  ["Light Work","You left {n} on the curb explaining to his crew where {x} went.","Onto The Next"]],
 rivalloss:[
  ["That Went Bad","{n} saw you coming from three blocks away.{c}","Heal Up"],
  ["Not Today","{n} had more guys than you had plans.{c}","Think It Through"]],
 deadbroke:[["Down Bad","An old friend finds you eating cold noodles on the curb. He peels off {x}, no questions. \u201cHire somebody. Buy a piece. Stop embarrassing me.\u201d","Get Back Up"]],
 cartelbroke:[
  ["You And What Army?","A cartel takes {x}. Right now you've got a group chat.","Back To Work"],
  ["Come Back Heavy","The old men looked at what you brought and kept eating. Still missing: {x}.","Yes Sir"]],
 cartelup:[["{x} Is Born","Twenty guns, fifty vests, five rides and a million in cash on the table. Nobody's laughing now, boss.","Take Your Seat"]],
 facpaid:[["Empty Room","He walked through {f}, wrote \"smells like laundry\" in his little book and went home. Expensive laundry.","Good Man"],["Wrong Address","The captain raided the building next door. Very thorough. Those poor yoga people.","Namaste"]],
 facmoved:[["Out The Back","By the time they kicked the door in, {f} was a very clean, very suspicious room.","Not A Crumb"],["Moving Day","Your crew carried it all out disguised as a couch. Nobody questions a couch.","Heavy Couch"]],
 facdrop:[["Butterfingers","Somebody dropped a bag. Then somebody slipped on the bag. {x} stayed behind.","Buy Them Shoes"]],
 faclaw:[["Objection","Three hours of paperwork at {f}. They left with {x} and a headache.","Bill Me Later"]],
 faclost:[["Community Donation","They carried {x} out of {f} and waved. One of them asked for a business card.","Smile And Wave"],["Lighter Shelves","{x} gone from {f}. The building is fine. The building is always fine.","Sweep Up"]],
 booksok:[["Clean Books","Turns out you run a very successful car wash. He even asked for a coupon.","Free Wax"],["Creative Accounting","He read the whole thing. He laughed twice. He left.","Keep Those Books"]],
 tourist:[["Enjoy Your Stay","Straw hat, camera, wrong pronunciation. {c} stamped you in and recommended a museum.","Skip The Museum"],["Honeymoon","You said you're on your honeymoon. Alone. They felt too bad to search you.","Thank You"]],
 flushed:[["Down The Drain","Half the bag is swimming somewhere under the airport. The fish are having a great day.","Goodbye Fish"]],
 egonew:[["{n} Is Yours","You earned a new Alter Ego. Nobody can buy it, and jail can't take it. Put it on and let them wonder.","Later"],
  ["New Face In Town","People started calling you {n} behind your back. Might as well make it official.","Later"]],
 gift_cash:[["Fat Envelope","{n} slid this under your door. No note. The envelope smells like his cologne.","Good Man"],["Lunch Is On {n}","Cash, folded into a napkin. From {n}, with something that might be ketchup.","Wipe It Off"]],
 gift_dope:[["Brown Paper Bag","{n} sent weed in a lunch bag with your name on it. Spelled wrong.","Close Enough"],["Special Delivery","A pigeon, a bag, a card from {n}. The pigeon wants a tip.","Tip The Pigeon"]],
 gift_gear:[["Happy Birthday","It's not your birthday. {n} just had a spare {x} lying around.","Best Birthday Ever"],["Slightly Used","{n} sent a {x}. Don't ask what the scratches are.","I Won't Ask"]],
 gift_soup:[["Grandma's Soup","{n}'s grandma made enough for everybody. Your guys in the clinic ate and walked out.","Bless Her"],["One More Bowl","Soup from {n}. You feel smarter, somehow.","Seconds"]],
 gift_welcome:[["Welcome To The Family","You and {n} are running together now. A little something to start with.","Family"]],
 newpal:[["{n} Is With You","You're one of each other's people now. Send a gift, or a threat. Both show you care.","My People"]],
 why_three:[["Easy, Santa","Three gifts a day per person. {n} is running out of shelf space.","Tomorrow Then"]],
 why_pile:[["Popular Guy","{n} got so many gifts today he can't open the door. Try tomorrow.","Show Off"]],
 why_full:[["Too Many Friends","That's more people than anybody can trust. Let somebody go first.","Tough Call"]],
 why_gone:[["Wrong Number","Nobody by that name on this block anymore.","Weird"]],
 tutask:[["First Day On The Block","Nobody knows you, nobody fears you, and you owe your cousin money. Want somebody to walk you around? It takes a minute."]],
 tutend:[["That's The Business","Buy where it grows, sell where it doesn't. Which city pays best? That's for you to find out. Collect from your grow house every day, and at level 5 people start coming for your money, so buy armor before they do. The bar at the bottom always knows what's next.","Let Me Cook"]],
 talkwin:[
  ["Smooth Talker","You told him you're a dentist. He showed you a tooth. You said floss. Everybody went home.","Floss Daily"],
  ["He Knows Your Uncle","Turns out he knows your uncle. You don't have an uncle. Neither of you mentioned it.","Send Regards"],
  ["Officer Feelings","He started talking about his divorce. Forty minutes later he hugged you and drove off.","Poor Guy"]],
 talkfail:[
  ["He's Not Buying It","\u201cOregano,\u201d he says. \u201cForty kilos of oregano.\u201d His price just went up."],
  ["Wrong Story","You said you're a priest. He asked for a blessing. You panicked and sang Happy Birthday. It'll cost more now."]],
 runwin:[
  ["Legs Of A Champion","Over the fence, through the laundry, past the dog. You dropped {x}, but he dropped his radio.","Breathe"],
  ["Gone","He got your left shoe and {x}. You got away.","Buy New Shoes"]],
 noplug:[["New Phone, Who Dis","The {d} people don't know you yet. They want to see level {l} before they pick up.","Leave A Message"],
  ["Stranger Danger","He looked at you, looked at the {d}, and closed the door. Come back at level {l}.","Rude"]],
 runride:[["Catch This","By the time he found his keys, your {r} was two districts away. You dropped {x} on the way.","Slow Down"]],
 code:[["Write This Down","Your game is saved online now. If this phone ends up in a river, this code brings it all back: {x}. Don't show it to anybody. It's also in Settings.","Got It Memorized"]],
 badcode:[["Who Sent You?","Nobody around here knows that code. Check it letter by letter: twelve of them, no spaces needed.","Try Again"]],
 no_signal2:[["No Signal","Couldn't reach the guy who keeps the books. Your game is safe, just try again in a minute.","One More Time"]],
 // real players: why you can't hit somebody right now
 no_young:[["Easy, Little Man","Get to level 5 before you start robbing real people. They bite.","Working On It"]],
 no_kid:[["He's A Baby","{n} still thinks a brick is for building. Let him grow a little first.","Fine, Later"]],
 no_gone:[["Ghost Town","Nobody has seen {n} in a week. Either he retired or he's in a trunk.","Pour One Out"]],
 no_broken:[["Nothing Left To Take","{n} got robbed three times today. He's standing outside in his socks. Have a heart.","Not The Socks"]],
 no_twice:[["Leave The Man Alone","You hit {n} twice today. At this point it's not business, it's a relationship.","It's Not Like That"]],
 no_tired:[["Your Boys Are Tired","Twenty hits in one day. Somebody fell asleep in the getaway car.","Let Them Nap"]],
 no_small:[["Pick On Somebody Your Size","{n} is more than ten levels under you. The whole block would laugh, and not with you.","Bigger Fish"]],
 no_shield:[["He's Laying Low","{n} just got hit and moved in with his grandma. Even you don't rob grandma's house.","Respect To Grandma"]],
 no_self:[["That's You","You want to rob yourself? The taxman already does that.","Good Point"]],
 no_signal:[["No Signal","The call dropped before anybody got there. Check your connection. If the hit went through, you'll see it when you're back online.","Shake The Phone"]]
};
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function fill(s,v){return s.replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined?v[k]:m;});}
function say(key,v,cls){var l=pick(VOICE[key]);showModal(fill(l[0],v),fill(l[1],v),[{label:fill(l[2],v),cls:cls||''}]);}
