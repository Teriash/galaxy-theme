// ==UserScript==
// @name         Teriash Themes - Galaxy 2.0
// @namespace    teriash.themes
// @version      1.2.13
// @description  Lokalny motyw nowego interfejsu Margonem; bez sieci i telemetrii.
// @match        https://*.margonem.pl/*
// @match        https://*.margonem.com/*
// @exclude      https://forum.margonem.pl/*
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==
(() => {
'use strict';
// Install before the game caches text textures or drawing methods.
const earlyEnabled = GM_getValue('galaxy-v125', GM_getValue('galaxy-v04', {})).enabled !== false;
let themeReady = false;
function installGalaxyCanvasText(){
 const page=typeof unsafeWindow!=='undefined'?unsafeWindow:window;
 const isEnabled=()=>themeReady?!!document.documentElement?.classList.contains('tg-v2'):earlyEnabled;
 function yellow(v){
  if(typeof v!=='string')return false;
  let rgb; const hex=v.match(/^#([0-9a-f]{6})$/i);
  if(hex){const n=parseInt(hex[1],16);rgb=[n>>16,(n>>8)&255,n&255];}
  else {const m=v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);if(m)rgb=m.slice(1,4).map(Number);}
  return !!rgb&&rgb[0]>=180&&rgb[1]>=145&&rgb[2]<=90&&rgb[0]-rgb[2]>=120&&rgb[1]-rgb[2]>=100;
 }
 for(const proto of [page.CanvasRenderingContext2D?.prototype,page.OffscreenCanvasRenderingContext2D?.prototype]){
  if(!proto)continue;
  for(const name of ['fillText','strokeText']){
   const original=proto[name];if(typeof original!=='function'||original.tgGalaxyCanvasText)continue;
   const prop=name==='fillText'?'fillStyle':'strokeStyle';
   const wrapped=function(...args){
    const c=this.canvas, size=Number((String(this.font).match(/([\d.]+)px/)||[])[1]);
    const allowed=c&&(c.id==='GAME_CANVAS'||c.id==='color-interface-notification'||!c.isConnected||(!c.id&&c.width>=240&&c.height>=45&&!c.classList?.contains('canvas-icon')&&!c.classList?.contains('canvas-notice')));
    if(!isEnabled()||!allowed||!(size>=18)||!yellow(this[prop]))return original.apply(this,args);
    const old=this[prop];try{this[prop]='#b9caff';return original.apply(this,args);}finally{this[prop]=old;}
   };
   wrapped.tgGalaxyCanvasText=true;
   try{proto[name]=wrapped;}catch(_){}
  }
 }
}
installGalaxyCanvasText();
function initGalaxy(){
const ASSETS = /* ASSETS */;
const CSS = /* CSS */;
const root = document.documentElement;
const defaults = {enabled:true, inventory:true, tips:true, chat:true, hud:true, map:true, cursor:false, glow:true, accent:'#9ab6ff'};
let cfg = {...defaults, ...GM_getValue('galaxy-v125', GM_getValue('galaxy-v125', GM_getValue('galaxy-v125', GM_getValue('galaxy-v04', {}))))};
const sections = {inventory:'Ekwipunek',tips:'Podpowiedzi',chat:'Czat',hud:'Dolny HUD',map:'Minimapa',cursor:'Kursor PNG',glow:'Poswiata'};
let active = false;
const style = document.createElement('style'); style.id='tg-v125-style';
style.textContent=CSS+'\nhtml.tg-v2{'+Object.entries(ASSETS).map(([k,v])=>`--tg-${k}:url("${v}");`).join('')+'}';
function apply(){root.classList.toggle('tg-v2',active && cfg.enabled); for(const k of Object.keys(sections))root.classList.toggle('tg-'+k,active && cfg.enabled && !!cfg[k]);root.classList.toggle('tg-no-glow',!cfg.glow); root.style.setProperty('--tg-accent',/^#[0-9a-f]{6}$/i.test(cfg.accent)?cfg.accent:defaults.accent);}
function save(){GM_setValue('galaxy-v125',cfg);apply();}
function panel(){if(!active)return;const old=document.getElementById('tg-v125-panel');if(old){old.remove();return;}const p=document.createElement('section');p.id='tg-v125-panel';p.style.cssText='position:fixed;top:80px;left:25px;z-index:2147483640;width:260px;max-width:90vw;max-height:80vh;overflow:auto;box-sizing:border-box;padding:16px;background:#111a2e;color:#e2eaff;border:1px solid #7187bc;border-radius:8px;font:13px Arial,sans-serif;box-shadow:0 10px 35px #0009';
const title=document.createElement('strong');title.textContent='TA | Galaxy 2.0';p.append(title);
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='margin:5px;padding:5px 8px;background:#26375a;color:#e2eaff;border:1px solid #7187bc;border-radius:4px;cursor:pointer';b.addEventListener('click',fn);p.append(b);}
button('Zamknij',()=>p.remove());
for(const [k,name] of Object.entries({enabled:'Motyw aktywny',...sections})){const l=document.createElement('label');l.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:10px 0';l.textContent=name;const i=document.createElement('input');i.type='checkbox';i.checked=!!cfg[k];i.addEventListener('change',()=>{cfg[k]=i.checked;save();});l.append(i);p.append(l);}
const l=document.createElement('label');l.textContent='Kolor akcentu ';const c=document.createElement('input');c.type='color';c.value=cfg.accent;c.addEventListener('input',()=>{cfg.accent=c.value;save();});l.append(c);p.append(l);button('Reset',()=>{cfg={...defaults};save();p.remove();panel();});document.body.append(p);}
GM_registerMenuCommand('Galaxy — ustawienia',panel);
GM_registerMenuCommand('Galaxy — wlacz / wylacz',()=>{cfg.enabled=!cfg.enabled;save();});
// CSS is applied only once actual NI is detected. Observe late game initialization.

function fixClanStage(){
 for(const pane of document.querySelectorAll('.clan-treasury-content')){
  const labels=[...pane.querySelectorAll('div,span,label')].filter(e=>e.childElementCount===0 && /^(Dostępny|Niedostępny|Załóż|Zdejmij)$/i.test(e.textContent.trim()));
  for(const label of labels){
   let card=label.parentElement;
   while(card && card!==pane){
    const r=card.getBoundingClientRect();
    if(r.width>=100 && r.width<=320 && r.height>=160 && /Załóż|Zdejmij/.test(card.textContent) && /Dostępny|Niedostępny/i.test(card.textContent)){
     card.classList.add('tg-clan-stage-card');
     const status=labels.find(e=>card.contains(e)&&/^(Dostępny|Niedostępny)$/i.test(e.textContent.trim()));
     const h=status?status.getBoundingClientRect().top-r.top:132;
     if(h>60)card.style.setProperty('--tg-stage-height',Math.min(h,Math.round(r.height*.65))+'px');
     break;
    } card=card.parentElement;
   }
  }
 }
}

function fixTreasuryLabels(){
 for(const pane of document.querySelectorAll('.clan-treasury-content')){
  const leaves=[...pane.querySelectorAll('div,span,label')].filter(e=>e.childElementCount===0);
  for(const el of leaves){
   const t=el.textContent.trim(); if(!/^(Złoto|Smocze Łuski|Strój klanowy)$/i.test(t))continue;
   const r=el.getBoundingClientRect(); if(!r.width||!r.height)continue;
   let bar=null;
   for(let p=el.parentElement;p&&p!==pane;p=p.parentElement){const b=p.getBoundingClientRect();if(b.height>=18&&b.height<=44&&b.width>=100&&b.width>=r.width)bar=p;else if(b.height>44)break;}
   if(!bar)continue;
   bar.classList.add('tg-treasury-bar');
   if(/Strój klanowy/i.test(t)){
    el.classList.add('tg-outfit-title');
    // Center text only; do not resize the decorative header or its parent.
    if(el.getBoundingClientRect().width>=bar.getBoundingClientRect().width*.8)el.style.setProperty('text-align','center');
    else if(getComputedStyle(el).position==='absolute'){el.style.setProperty('left','50%');el.style.setProperty('transform','translateX(-50%)');}
   }else{
    el.classList.add('tg-treasury-title');
    for(const v of leaves){if(v!==el&&bar.contains(v)&&/^\d[\d\s.,]*$/.test(v.textContent.trim()))v.classList.add('tg-treasury-value');}
   }
  }
 }
}
function fixClanHeaders(){
 const sel='.interface-element-header-1-background,.interface-element-header-1-background-stretch,.interface-element-header-2-background,.interface-element-header-2-background-stretch,.interface-element-table-header-1-background,.interface-element-table-header-3-background,.header-background,.header-wrapper,.table-header,.content-header';
 for(const pane of document.querySelectorAll('.clan')){
  for(const el of pane.querySelectorAll(sel)){
   const r=el.getBoundingClientRect(); if(r.height<12||r.height>48||r.width<15)continue;
   let outer=el; const par=el.parentElement; const pr=par.getBoundingClientRect();
   if(pr.height>=r.height-3&&pr.height<=r.height+8&&pr.width>=r.width&&pr.width<=r.width+100&&!par.matches('button,input,select'))outer=par;
   if(outer!==el){outer.classList.add('tg-header-surface');el.classList.add('tg-header-piece');}
  }
 }
}

// Local visual detection, restricted to the settings navigation. No input values read.
function fixSettingsMenu(){
 const categories=/^(Akcje|Wygląd|Dźwięki|Sterowanie|Inne)(?:\s*\d+)?$/i;
 const options=/^(Interakcje z Graczami|Walka|Leczenie|Poruszanie się|Przedmioty|Filtr łupów|Minutnik|Interfejs|Łupy|Powiadomienia|Obszar rozgrywki|Ekwipunek|Podręczna mapa i widoczność|Czat)$/i;
 for(const win of document.querySelectorAll('.settings-window,.border-window')){
  const wr=win.getBoundingClientRect(); if(wr.width<250||wr.height<120)continue;
  if(!win.matches('.settings-window')&&!/Konfiguracja|Ustawienia Gry/.test(win.querySelector('.header-label-positioner')?.textContent||'')&&!win.textContent.includes('Interakcje z Graczami'))continue;
  for(const leaf of win.querySelectorAll('div,span,label,a,li')){
   if(leaf.childElementCount)continue;
   const t=leaf.textContent.trim(), cat=categories.test(t); if(!cat&&!options.test(t))continue;
   const r=leaf.getBoundingClientRect(); if(!r.width||!r.height||r.left>wr.left+wr.width*.55)continue;
   let row=leaf;
   for(let a=leaf.parentElement;a&&a!==win;a=a.parentElement){const b=a.getBoundingClientRect();if(b.height>40||b.width>wr.width*.6)break;if(b.height>=12&&b.width>=r.width)row=a;}
   if(cat){
    const native=leaf.closest('.type-header');
    if(native && win.contains(native))row=native;
    row.classList.remove('tg-settings-option');
    row.classList.add('tg-settings-category');
    leaf.classList.add('tg-category-paint');
    const rr=row.getBoundingClientRect();
    for(const node of row.querySelectorAll('div,span,label')){
     const b=node.getBoundingClientRect();
     if(node.contains(leaf)||b.width>=rr.width*.55||node===leaf)node.classList.add('tg-category-paint');
    }
   }else{
    if(row.closest('.type-header,.tg-settings-category'))continue;
    row.classList.add('tg-settings-option');
    for(const node of row.querySelectorAll('div,span,label')){
     const b=node.getBoundingClientRect(), rr=row.getBoundingClientRect();
     if(b.width>=rr.width*.65&&b.height>=rr.height*.55)node.classList.add('tg-settings-layer');
    }
   }
  }
 }
}

// Paint the actual editable field, not a parent whose dimensions vary between windows.
function fixSearchFields(){
 const wrappers='.search-component,.search-wrapper,.search-input-wrapper,.search-panel,.find-input';
 const fields='input:not([type]),input[type="text"],input[type="search"],textarea,[contenteditable="true"]';
 for(const el of document.querySelectorAll(fields)){
  if(el.closest('#tg-v125-panel'))continue;
  const hint=['placeholder','aria-label','name','data-placeholder','title'].map(k=>el.getAttribute(k)||'').join(' ')+' '+(typeof el.className==='string'?el.className:'');
  const box=el.closest(wrappers);
  const search=el.matches('input[type="search"]')||/szukaj|wyszuk|search|filtruj|filter-input/i.test(hint)||!!box;
  el.classList.toggle('tg-search-field',search);
  if(!search)continue;
  // Paint only the narrow strip surrounding the actual search field.
  const r=el.getBoundingClientRect();
  if(r.width>0 && r.height>0 && r.height<=60){
   for(let a=el.parentElement, depth=0;a && depth<4; a=a.parentElement,depth++){
    const b=a.getBoundingClientRect();
    if(b.height>Math.max(52,r.height+22)||b.width<r.width-2||b.width>r.width+180||b.height<r.height-3)break;
    if(a.matches('.border-window,.scroll-pane,.scroll-wrapper,.left-column,.right-column,.content,form')||a.querySelectorAll('input,textarea,[contenteditable=true]').length!==1)break;
    a.classList.add('tg-search-strip');
    for(const n of a.children){
     if(n===el||n.contains(el)||n.matches('button,a,input,textarea,[role=button]')||n.querySelector('input,textarea,button,a,[role=button]')||n.textContent.trim())continue;
     const q=n.getBoundingClientRect();
     if(q.width>=b.width*.7 && q.height>=b.height*.65)n.classList.add('tg-search-backplate');
    }
   }
  }
  if(box){
   box.classList.add('tg-search-host');
   for(const icon of box.querySelectorAll('.search-icon,.loupe,.magnifier,.search-loupe,.search-glass,.icon')){
    if(icon===el||icon.contains(el)||el.contains(icon)||icon.closest('.search-x,.clear-cross,.search-clear,button,a,[role="button"]'))continue;
    if(icon.querySelector('input,textarea,button,a,[contenteditable]'))continue;
    icon.classList.add('tg-search-old-icon');
   }
  }
 }
}



function fixWidgetWindows(){
 const exclude='.settings-window,.clan,.skills-window,.left-grouped-list-and-right-description-window,.trade-window,.auction-window,.depo,.shop-wrapper,.craft-window,.mail-window,.party-window-full';
 for(const win of document.querySelectorAll('.border-window:not(.transparent),.interface-element-border-window-frame')){
  const r=win.getBoundingClientRect();
  const isCandidate=r.width>=150 && r.width<=420 && r.height>=70 && r.height<=430;
  const excluded=win.matches(exclude) || !!win.querySelector(exclude);
  const header=(win.querySelector('.header-label-positioner')?.textContent||'').trim();
  const likelyWidget=isCandidate && !excluded && header.length>0;
  win.classList.toggle('tg-widget-window', likelyWidget);
  if(!likelyWidget) continue;
  const c=win.querySelector(':scope > .content') || win.querySelector('.content');
  if(c) c.classList.add('tg-widget-content');
  for(const node of win.querySelectorAll('.background-wrapper,.paper-background,.content-background,.scroll-pane,.scroll-wrapper,.inner-content,.window-content,.details-wrapper,.items-content,.party__wrapper,.list-wrapper')){
    const b=node.getBoundingClientRect();
    if(b.width>=r.width-40 && b.height>=r.height-70) node.classList.add('tg-widget-surface');
  }
 }
}



function fixSpecialWidgets(){
 const names=/^(Okno przelogowywania|Ekwipunek Postaci|Grupa|Gracze na mapie|Sortownik|Podgląd|Szczegóły|Podręczna mapa|Minutnik|Wykrywanie na mapie|Poszukiwani Gracze)(?:\s|$)/i;
 for(const h of document.querySelectorAll('.header-label-positioner,.header-label')){
  const text=(h.querySelector('.text')?.textContent||h.textContent).trim();
  if(!names.test(text))continue;
  // Include transparent windows, previously excluded from the detector.
  const win=h.closest('.border-window')||h.closest('.interface-element-border-window-frame');
  if(!win)continue;
  win.classList.add('tg-special-window');
  if(/^(Gracze na mapie|Sortownik|Podgląd|Szczegóły|Minutnik|Wykrywanie na mapie|Poszukiwani Gracze)(?:\s|$)/i.test(text))win.classList.add('tg-new-small-window');
  if(/^Podręczna mapa(?:\s|$)/i.test(text))win.classList.add('tg-map-window');
  if(/^Minutnik(?:\s|$)/i.test(text))win.classList.add('tg-minutnik-window');
  const wr=win.getBoundingClientRect();
  for(const n of win.querySelectorAll('.content,.border-image,.interface-element-border-window-frame,.interface-element-box-shadow-transparent-window,.background,.background-wrapper,.scroll-pane,.scroll-wrapper,.inner-content,.window-content,.wrapper,.container,.section,[class*="background"]')){
   if(n===win||n.closest('.header-label-positioner,.header-label,.item,.eq-slot,.party-member,.party__member,button,.button,.widget-button,.icon,.search-component'))continue;
   const r=n.getBoundingClientRect();
   if(r.width>=wr.width*.75 && r.height>=Math.min(45,wr.height*.35)) n.classList.add('tg-special-surface');
  }
 }
}


// Loot: only inspect native controls and clipping along their ancestor paths.
function fixLootWindows(){
 for(const pane of document.querySelectorAll('.loot-window')){
  const win=pane.closest('.border-window')||pane;
  win.classList.add('tg-loot-frame');
  const footers=pane.querySelectorAll('.bottom-wrapper,.bottom-bar-wrapper,.bottom-bar');
  for(const footer of footers){
   footer.classList.add('tg-loot-footer');
   for(let a=footer.parentElement;a&&a!==win;a=a.parentElement){
    if(a.matches('.items-wrapper,.scroll-pane,.scroll-wrapper') && a.querySelector('.loot-item-wrapper'))break;
    a.classList.add('tg-loot-footer-path');
   }
  }
  for(const card of pane.querySelectorAll('.loot-item-wrapper')){
   const all=[...card.querySelectorAll('button,.button,.widget-button,[role="button"],.btn-min')];
   const controls=all.filter(e=>!all.some(a=>a!==e&&a.contains(e)));
   for(const e of controls){
    const hint=[e.getAttribute('title'),e.getAttribute('aria-label'),e.getAttribute('data-tip'),e.getAttribute('tip'),e.className,e.textContent].join(' ').toLowerCase();
    let kind=/koniecznie|bardzo|must|need|double.check/.test(hint)?'need':/nie chc|pass|reject|decline|disagree|negative/.test(hint)?'pass':/chcę|chce|want|accept|agree|positive/.test(hint)?'want':'';
    if(kind)e.dataset.tgLootChoice=kind;
   }
   // Native cards use the pair check/cross, with optional third priority button below.
   if(controls.length===2||controls.length===3){
    const ordered=controls.slice().sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return Math.abs(x.top-y.top)>8?x.top-y.top:x.left-y.left;});
    ordered.forEach((e,i)=>{if(!e.dataset.tgLootChoice)e.dataset.tgLootChoice=['want','pass','need'][i];});
   }
  }
 }
}


// The game's displayed loot decision is authoritative, including automatic filters.
function lootDecision(text){
 const t=text.trim().toLowerCase().replace(/\s+/g,' ');
 if(/^(nie chcę|nie chce)$/.test(t))return 'pass';
 if(/^(chcę bardzo|chce bardzo|bardzo chcę|koniecznie|koniecznie potrzebuję|koniecznie chcę|potrzebuję)$/.test(t))return 'need';
 if(/^(chcę|chce)$/.test(t))return 'want';
 return '';
}
function setLootChoice(card,choice,remember=true){
 if(!card)return;
 const controls=[...card.querySelectorAll('[data-tg-loot-choice]')];
 if(remember){
  if(choice) card.dataset.tgManualChoice=choice;
  else delete card.dataset.tgManualChoice;
 }
 if(choice) card.dataset.tgCurrentLootChoice=choice;
 else delete card.dataset.tgCurrentLootChoice;
 for(const e of controls){
  const state=!choice?'unknown':e.dataset.tgLootChoice===choice?'on':'off';
  if(e.dataset.tgFilterState!==state)e.dataset.tgFilterState=state;
 }
}
function syncLootFilter(){
 for(const card of document.querySelectorAll('.loot-window .loot-item-wrapper')){
  const controls=[...card.querySelectorAll('[data-tg-loot-choice]')];
  if(!controls.length)continue;
  const labels=[...card.querySelectorAll('div,span,label,p,.info')].filter(e=>!e.closest('[data-tg-loot-choice],button,[role=button],.button,.widget-button')&&!e.querySelector('[data-tg-loot-choice]')&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
  const decisions=[...new Set(labels.map(e=>lootDecision(e.textContent)).filter(Boolean))];
  let choice=decisions.length===1?decisions[0]:'';
  if(!choice){
   const native=controls.filter(e=>e.matches('.active,.selected,.checked,.pressed,.chosen,.is-active,.is-selected,[aria-pressed=true],[aria-checked=true],[data-selected=true],:has(input:checked)'));
   if(native.length===1)choice=native[0].dataset.tgLootChoice;
  }
  if(!choice) choice=card.dataset.tgManualChoice || card.dataset.tgCurrentLootChoice || '';
  setLootChoice(card,choice,false);
 }
}
root.addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-tg-loot-choice]');
 if(!btn || !root.contains(btn)) return;
 const card=btn.closest('.loot-item-wrapper');
 if(!card) return;
 setLootChoice(card,btn.dataset.tgLootChoice||'',true);
 requestAnimationFrame(()=>{if(active&&cfg.enabled)syncLootFilter();});
});
const lootStateObserver=new MutationObserver(()=>{if(active&&cfg.enabled)syncLootFilter();});
lootStateObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-pressed','aria-checked','data-selected','checked']});
function fixHudBackdrop(){
 for(const el of document.querySelectorAll('.bottom-panel-of-bottom-positioner .bottom-panel-graphic')){
  if(getComputedStyle(el).position==='static')el.classList.add('tg-hud-relative');
 }
}
// Style native nodes, including reused message nodes, before painting.
const noticeExcluded='.border-window,.new-chat-window,.chat-layer,.chat-input-wrapper,.tip-wrapper,.t_item,.bottom-panel-of-bottom-positioner,button,input,textarea,script,style,svg';
const yellowColor=v=>{const m=v.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);return !!m&&+m[1]>=160&&+m[2]>=115&&+m[3]<120;};
function fixGalaxyNotices(scope=document.body){
 if(!scope||!active||!cfg.enabled)return;
 if(scope.nodeType===3)scope=scope.parentElement;
 if(!scope||scope.closest(noticeExcluded))return;
 const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
 let node; while((node=walker.nextNode())){
  const el=node.parentElement;
  if(!el||!node.textContent.trim()||el.closest(noticeExcluded))continue;
  const c=getComputedStyle(el);
  if(parseFloat(c.fontSize)<18||(!yellowColor(c.color)&&!yellowColor(c.webkitTextFillColor)))continue;
  const r=el.getBoundingClientRect();
  if(r.width<20||r.height<12||Math.abs((r.left+r.right)/2-innerWidth/2)>innerWidth*.36||r.top>innerHeight*.9||r.bottom<innerHeight*.08)continue;
  el.classList.add('tg-notice-text');
 }
}
function detect(){const found=!!document.querySelector('.bottom-panel-of-bottom-positioner, .game-window-positioner .inventory_wrapper, .interface-element-equipment');if(found!==active){active=found;apply();if(!active)document.getElementById('tg-v125-panel')?.remove();}}
(document.head||root).append(style);detect();themeReady=true;fixGalaxyNotices();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();syncLootFilter();}let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;detect();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();syncLootFilter();}});}});observer.observe(root,{childList:true,subtree:true});
const noticeObserver=new MutationObserver(records=>{
 if(!active||!cfg.enabled)return;
 const scopes=new Set();
 for(const r of records){
  if(r.type==='childList'){for(const n of r.addedNodes)if(n.nodeType===1||n.nodeType===3)scopes.add(n);}
  else if(r.type==='characterData')scopes.add(r.target);
  else if(r.target instanceof Element&&!r.target.closest(noticeExcluded))scopes.add(r.target);
 }
 for(const n of scopes)if(n.isConnected)fixGalaxyNotices(n);

});
noticeObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style','class']});
window.addEventListener("resize",()=>{if(active&&cfg.enabled){fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();syncLootFilter();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGalaxy,{once:true});else initGalaxy();
})();
