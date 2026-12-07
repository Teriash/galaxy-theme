// ==UserScript==
// @name         Teriash Themes - Galaxy 2.0
// @namespace    teriash.themes
// @version      1.1.1
// @description  Lokalny motyw nowego interfejsu Margonem; bez sieci i telemetrii.
// @match        https://*.margonem.pl/*
// @match        https://*.margonem.com/*
// @exclude      https://forum.margonem.pl/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==
(() => {
'use strict';
const ASSETS = /* ASSETS */;
const CSS = /* CSS */;
const root = document.documentElement;
const defaults = {enabled:true, inventory:true, tips:true, chat:true, hud:true, map:true, cursor:false, glow:true, accent:'#9ab6ff'};
let cfg = {...defaults, ...GM_getValue('galaxy-v10881', GM_getValue('galaxy-v10885', GM_getValue('galaxy-v108', GM_getValue('galaxy-v04', {}))))};
const sections = {inventory:'Ekwipunek',tips:'Podpowiedzi',chat:'Czat',hud:'Dolny HUD',map:'Minimapa',cursor:'Kursor PNG',glow:'Poswiata'};
let active = false;
const style = document.createElement('style'); style.id='tg-v104-style';
style.textContent=CSS+'\nhtml.tg-v2{'+Object.entries(ASSETS).map(([k,v])=>`--tg-${k}:url("${v}");`).join('')+'}';
function apply(){root.classList.toggle('tg-v2',active && cfg.enabled); for(const k of Object.keys(sections))root.classList.toggle('tg-'+k,active && cfg.enabled && !!cfg[k]);root.classList.toggle('tg-no-glow',!cfg.glow); root.style.setProperty('--tg-accent',/^#[0-9a-f]{6}$/i.test(cfg.accent)?cfg.accent:defaults.accent);}
function save(){GM_setValue('galaxy-v10881',cfg);apply();}
function panel(){if(!active)return;const old=document.getElementById('tg-v104-panel');if(old){old.remove();return;}const p=document.createElement('section');p.id='tg-v104-panel';p.style.cssText='position:fixed;top:80px;left:25px;z-index:2147483640;width:260px;max-width:90vw;max-height:80vh;overflow:auto;box-sizing:border-box;padding:16px;background:#111a2e;color:#e2eaff;border:1px solid #7187bc;border-radius:8px;font:13px Arial,sans-serif;box-shadow:0 10px 35px #0009';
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

function alignSearchIcons(){
 for(const box of document.querySelectorAll('.search-component')){
  const field=box.querySelector('input:not([type=hidden]),textarea,[contenteditable=true]');
  if(!field)continue;
  const b=box.getBoundingClientRect(), f=field.getBoundingClientRect();
  if(b.width<10||b.height<10||f.width<10||f.height<8)continue;
  const scale=box.offsetWidth?b.width/box.offsetWidth:1;
  const sy=box.offsetHeight?b.height/box.offsetHeight:scale;
  const gap=(f.left-b.left)/scale;
  const size=Math.max(9,Math.min(16,(f.height/sy)-6,gap-4));
  const native=[...box.querySelectorAll('.search-icon,.loupe,.magnifier,.search-button,.icon,[class*="search-loupe"],[class*="search-glass"]')].find(el=>{
   const r=el.getBoundingClientRect();return !el.contains(field)&&!el.closest('.search-x,.clear-cross')&&r.width>=8&&r.height>=8&&r.right<=f.left+3&&r.left>=b.left-2&&Math.abs((r.top+r.bottom-f.top-f.bottom)/2)<12;
  });
  for(const old of box.querySelectorAll('.tg-search-loupe'))if(old!==native)old.classList.remove('tg-search-loupe');
  box.classList.toggle('tg-search-native-icon',!!native);
  box.classList.toggle('tg-search-no-gutter',!native&&gap<13);
  if(native)native.classList.add('tg-search-loupe');
  box.style.setProperty('--tg-search-size',Math.round(size)+'px');
  box.style.setProperty('--tg-search-x',Math.round((gap-size)/2)+'px');
  box.style.setProperty('--tg-search-y',Math.round((f.top+f.height/2-b.top)/sy-size/2)+'px');
 }
}
function fixSearchFields(){
 for(const el of document.querySelectorAll('input:not([type]),input[type="text"],input[type="search"]')){
  if(el.closest('.search-component,#tg-v104-panel'))continue;
  const hint=[el.getAttribute('placeholder'),el.getAttribute('aria-label'),el.getAttribute('name'),el.className].filter(x=>typeof x==='string').join(' ');
  const isSearch=el.type==='search'||/szukaj|wyszuk|search|filtruj|filter-input/i.test(hint)||!!el.closest('.search-wrapper,.search-input-wrapper,.search-panel,.find-input');
  el.classList.toggle('tg-search-field',isSearch);
 }
}

function detect(){const found=!!document.querySelector('.bottom-panel-of-bottom-positioner, .game-window-positioner .inventory_wrapper, .interface-element-equipment');if(found!==active){active=found;apply();if(!active)document.getElementById('tg-v104-panel')?.remove();}}
(document.head||root).append(style);detect();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();alignSearchIcons();}let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;detect();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();alignSearchIcons();}});}});observer.observe(root,{childList:true,subtree:true});
window.addEventListener("resize",()=>{if(active&&cfg.enabled)alignSearchIcons();});
})();
