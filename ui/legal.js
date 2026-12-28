/* FICTION NOTICE. Shown once per phone with an OK button, on the start screen, and in full in Settings. */
var FICTION='Dope Wars Empires is fiction. The people, gangs, police and places in it are made up, or used only as a backdrop. It doesn\'t promote, encourage or condone crime, violence or drug use, and nobody can buy, sell or arrange anything illegal through it. All the money in the game is pretend. It\'s made for adults. If drugs are hurting you or somebody close to you, talk to a doctor or a local support line. Asking for help is a strong move.';
function showNotice(next){
  var seen;try{seen=localStorage.getItem('dwe_notice')||localStorage.getItem('dwe_adult');}catch(e){}
  if(seen||window.TUTORIAL===false){next();return;}
  showModal('It\'s Only A Game','Everything in here is fiction, made for adults. We don\'t promote or condone crime or drug use, and nothing in this game is real or for sale.',[
    {label:'OK',cls:'p',cb:function(){try{localStorage.setItem('dwe_notice','1');}catch(e){}next();}}]);}
function finePrint(){var s=document.getElementById('startScreen');if(s&&!document.getElementById('fine'))s.insertAdjacentHTML('beforeend','<p id="fine">18+. Everything here is fiction. We don\'t promote or condone crime or drug use, and nothing in this game is real or for sale.</p>');}
var _ihL=installHint;installHint=function(){_ihL();finePrint();};
finePrint();
document.getElementById('restartConfirm').insertAdjacentHTML('beforebegin','<details id="about"><summary>About this game</summary><p>'+FICTION+'</p></details>');
