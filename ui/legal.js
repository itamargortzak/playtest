/* FICTION NOTICE and the 18+ question. Asked once per phone, shown in full in Settings. */
var FICTION='Dope Wars Empires is fiction. The people, gangs, police and places in it are made up, or used only as a backdrop. It doesn\'t promote, encourage or condone crime, violence or drug use, and nobody can buy, sell or arrange anything illegal through it. All the money in the game is pretend. It\'s made for adults. If drugs are hurting you or somebody close to you, talk to a doctor or a local support line. Asking for help is a strong move.';
function isAdult(){try{return localStorage.getItem('dwe_adult')==='1';}catch(e){return false;}}
function askAdult(next){
  if(isAdult()||window.TUTORIAL===false){next();return;}
  showModal('It\'s Only A Game','Everything in here is fiction. We don\'t promote or condone crime or drug use, and nothing in this game is real or for sale. It\'s made for adults.',[
    {label:'I\'m 18 or older',cls:'p',cb:function(){try{localStorage.setItem('dwe_adult','1');}catch(e){}next();}},
    {label:'I\'m under 18',cb:function(){var again=function(){showModal('See You Later','This one is for adults. Go build something, break something, call your grandma. Come back when you\'re 18.',[{label:'Go back',cb:function(){askAdult(next);}}]);};again();}}]);}
function finePrint(){var s=document.getElementById('startScreen');if(s&&!document.getElementById('fine'))s.insertAdjacentHTML('beforeend','<p id="fine">18+. Everything here is fiction. We don\'t promote or condone crime or drug use, and nothing in this game is real or for sale.</p>');}
var _ihL=installHint;installHint=function(){_ihL();finePrint();};
finePrint();
document.getElementById('restartConfirm').insertAdjacentHTML('beforebegin','<details id="about"><summary>About this game</summary><p>'+FICTION+'</p></details>');
