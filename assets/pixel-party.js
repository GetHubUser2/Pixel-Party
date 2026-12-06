(()=>{'use strict';
  const key='pixel-party-save-v1';
  let memory={points:0,purchases:{}};
  let memoryOnly=false;

  function clean(value){
    const points=Number.isFinite(Number(value?.points))?Math.max(0,Math.floor(Number(value.points))):0;
    const purchases=value?.purchases&&typeof value.purchases==='object'&&!Array.isArray(value.purchases)?value.purchases:{};
    return {points,purchases:{...purchases}};
  }
  function read(){
    if(memoryOnly)return clean(memory);
    try{return clean(JSON.parse(localStorage.getItem(key)||'{}'))}
    catch{return clean(memory)}
  }
  function update(){
    const state=read();
    document.querySelectorAll('[data-points]').forEach(node=>{node.textContent=String(state.points)});
    document.dispatchEvent(new CustomEvent('pixelparty:change',{detail:state}));
  }
  function save(state){
    memory=clean(state);
    try{localStorage.setItem(key,JSON.stringify(memory))}
    catch{memoryOnly=true}
    update();
  }
  function earn(amount=1){
    const value=Math.max(0,Math.floor(Number(amount)||0));
    if(!value)return read().points;
    const state=read();state.points+=value;save(state);return state.points;
  }
  function purchase(id,cost){
    const state=read(),price=Math.max(0,Math.floor(Number(cost)||0));
    if(state.purchases[id])return {ok:false,reason:'owned',points:state.points};
    if(state.points<price)return {ok:false,reason:'points',points:state.points};
    state.points-=price;state.purchases[id]=true;save(state);return {ok:true,points:state.points};
  }
  window.PixelParty=Object.freeze({getPoints:()=>read().points,hasItem:id=>Boolean(read().purchases[id]),earn,purchase,refresh:update});
  document.addEventListener('DOMContentLoaded',update);
  window.addEventListener('storage',event=>{if(event.key===key)update()});
})();
