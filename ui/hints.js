/* HINTS about facilities and projects: the two things that make you rich while you sleep, and the easiest to forget */
var _gH=guides;guides=function(){
  var out=_gH(),loud=[],calm=[];function q(s){return function(){return document.querySelector(s);};}
  // projects
  var nx=projectNextSlot();if(nx){var d=projectDef(nx.pid),ti=nx.tierIdx!==undefined?nx.tierIdx:projectTier(nx.pid),t=d.tiers[ti];
    if(t){var miss=projectMissingReqs(nx.pid,ti),lv=t.unlockLvl||1;
      if(!miss.length)loud.push({tab:'projects',text:t.name+' is ready to build',find:q('#proj-'+nx.pid+' .btn.p'),loud:true,post:function(){enter('projects',nx.pid);}});
      else if(G.level>=lv)calm.push({tab:'projects',text:'Next project, '+t.name+': '+miss[0].replace(/^Need/,'need'),find:q('#proj-'+nx.pid+' .nxt'),post:function(){enter('projects',nx.pid);}});
      else if(G.level>=lv-3)calm.push({tab:'projects',text:t.name+' opens at level '+lv+'. Start saving for it',find:q('#proj-'+nx.pid+' .nxt'),post:function(){enter('projects',nx.pid);}});}}
  // facilities
  FACILITIES.some(function(f){var s=(G.facilities||{})[f.id],b='#fac-'+f.id+' ';
    if(!s){if(!facilityUnlocked(f)||G.level<f.unlockLvl)return false;var c=(f.build||0),man=hasCrewFor(facilityNextCrewReq(f,null));
      if(G.cash>=1.3*c&&man)loud.push({tab:'facilities',text:'Build a '+f.name+'. It makes dope while you sleep',find:q(b+'.btn.p'),loud:true,post:function(){enter('facilities',f.id);}});
      else if(G.cash>=c&&!man)calm.push({tab:'crew',text:'Your '+f.name+' needs '+fmtCrewReq(facilityNextCrewReq(f,null))+' to open',find:q('#main [data-hire]:not([disabled])')});
      else if(G.cash>=0.5*c)calm.push({tab:'facilities',text:fmt(c-G.cash>0?c-G.cash:0)+' more and you can build a '+f.name,find:q(b+'.nxt'),post:function(){enter('facilities',f.id);}});
      return true;}
    var u=facilityNextCost(f,s);if(u&&G.cash>=8*u&&hasCrewFor(facilityNextCrewReq(f,s)))loud.push({tab:'facilities',text:'Pocket change: upgrade your '+f.name+' to level '+(s.level+1),find:q(b+'.btn.p'),loud:true,post:function(){enter('facilities',f.id);}});
    return false;});
  if(out.some(function(g){return g.loud&&g.tab==='facilities';}))loud=loud.filter(function(g){return g.tab!=='facilities';}); // collect first, upgrade after
  var i=0;while(out[i]&&out[i].loud&&out[i].tab==='missions')i++;out=out.slice(0,i).concat(loud.slice(0,2),out.slice(i));
  var k=out.findIndex(function(g){return !g.loud;});if(k<0)k=out.length;return out.slice(0,k).concat(calm.slice(0,1),out.slice(k));};
