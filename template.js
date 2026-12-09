// ==UserScript==
// @name         Teriash Themes
// @namespace    teriash.themes
// @version      1.3.4
// @description  Motyw w stylu Galaxy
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
const ASSETS = /* ASSETS */;
// 1.2.97: identify the confirmed 32x32 Blob marker by its pixels, once per image.
let tgCrossEnabled93=true;
try {
 const saved=GM_getValue('galaxy-v125',GM_getValue('galaxy-v04',{}))||{};
 tgCrossEnabled93=saved.enabled!==false&&saved.map!==false;
 const page=typeof unsafeWindow==='undefined'?window:unsafeWindow;
 const proto=page.CanvasRenderingContext2D.prototype;
 const nativeDraw=proto.drawImage;
 const cache=new WeakMap();
 const scratch=document.createElement('canvas');scratch.width=scratch.height=32;
 const ctx=scratch.getContext('2d',{willReadFrequently:true});
 const replacement=document.createElement('canvas');replacement.width=replacement.height=32;
 const replacementCtx=replacement.getContext('2d');
 let ready=false;
 const art=new page.Image();
 art.onload=()=>{nativeDraw.call(replacementCtx,art,0,0,32,32);ready=true;};
 art.src=ASSETS['move-cross'];
 function isRedCross(img){
  ctx.clearRect(0,0,32,32);nativeDraw.call(ctx,img,0,0,32,32);
  const pixels=ctx.getImageData(0,0,32,32).data;
  let red=0,diagonal=0,other=0;const arms=[0,0,0,0];
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const i=(y*32+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
   if(a<90)continue;
   if(r>75&&r>g*1.35&&r>b*1.3){
    red++;if(Math.min(Math.abs(x-y),Math.abs(x+y-31))<=6)diagonal++;
    if(Math.abs(x-15.5)>5&&Math.abs(y-15.5)>5)arms[(y>15?2:0)+(x>15?1:0)]++;
   }else other++;
  }
  return red>=100&&red<=600&&diagonal/red>.86&&other<red*.65&&arms.every(n=>n>=12);
 }
 const hook=function(img,...args){
  if(tgCrossEnabled93&&ready&&args.length===2&&img&&img.naturalWidth===32&&img.naturalHeight===32){
   let known=cache.get(img);
   if(known===undefined){
    known=false;
    if((img.currentSrc||img.src||'').startsWith('blob:')){
     try{known=isRedCross(img);}catch(_){ /* preserve original */ }
    }
    cache.set(img,known);
   }
   if(known)return nativeDraw.call(this,replacement,...args);
  }
  return nativeDraw.call(this,img,...args);
 };
 proto.drawImage=typeof exportFunction==='function'?exportFunction(hook,page):hook;
}catch(_){ /* preserve original rendering if unavailable */ }
// 1.2.99: skin the native loading screen before NI initialization.
// Keep the native logo, progress, visibility and loading logic untouched.
try {
 const saved=GM_getValue('galaxy-v125',GM_getValue('galaxy-v04',{}))||{};
 if(saved.enabled!==false && window.top===window.self){
  const skin=document.createElement('style');skin.id='tg-loader99-style';
  skin.textContent=`.tg-loader99-screen {
   background-color:#040711!important;
   background-image:
    linear-gradient(rgba(0,0,0,.17),rgba(0,0,0,.17)),
    radial-gradient(ellipse at 50% 48%,rgba(4,8,22,.86) 0%,rgba(4,8,22,.3) 26%,transparent 48%),
    radial-gradient(ellipse at 18% 24%,rgba(47,77,164,.48),transparent 48%),
    radial-gradient(ellipse at 78% 72%,rgba(92,43,157,.48),transparent 47%),
    radial-gradient(ellipse at 70% 15%,rgba(32,94,153,.30),transparent 45%),
    url("${ASSETS['nebula']}"),
    linear-gradient(135deg,#050815,#0b1230 52%,#10091e)!important;
   background-size:cover,cover,cover,cover,cover,cover,cover!important;
   background-position:center!important;
   background-repeat:no-repeat!important;
   background-blend-mode:normal,normal,screen,screen,screen,screen,normal!important;
  }
  .tg-loader99-screen > * {
   filter:hue-rotate(190deg) saturate(.85)!important;
  }
  .tg-loader99-screen .tg-loader101-logo,
  .tg-loader99-screen .tg-loader101-logo-before::before,
  .tg-loader99-screen .tg-loader101-logo-after::after {
   background-image:radial-gradient(ellipse at 32% 28%,#e0f7ff 0%,#78c7ff 10%,transparent 42%),url("${ASSETS['nebula']}"),linear-gradient(140deg,#a4e7ff 0%,#377bea 35%,#7046ce 70%,#c1adff 100%)!important;
   background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;
   background-blend-mode:screen,screen,normal!important;
   -webkit-mask-image:var(--tg-loader101-mask)!important;mask-image:var(--tg-loader101-mask)!important;
   -webkit-mask-size:contain!important;mask-size:contain!important;
   -webkit-mask-position:center!important;mask-position:center!important;
   -webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important;
   filter:hue-rotate(-190deg) saturate(1.18)!important;
  }
  .tg-loader99-screen > .tg-loader101-logo {filter:none!important;}
  .tg-loader99-screen img.tg-loader101-logo {object-position:10000px 10000px!important;}
  .tg-loader99-screen::after {
   content:'Made by Teriash';position:fixed;right:26px;bottom:22px;
   color:#aab1c5;font:500 12px/1.4 Arial,sans-serif;letter-spacing:1.6px;
   pointer-events:none;z-index:10;opacity:.85;
  }`;
  const logoPattern=/\/img\/gui\/loader\/loader-image\.png(?:[?#"')]|$)/i;
  let done=false,queued=false,observer;
  function mark(logo){
   if(!logo||!logo.isConnected)return false;
   for(let p=logo;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
    const r=p.getBoundingClientRect();const cs=getComputedStyle(p);
    if(r.width>=innerWidth*.9&&r.height>=innerHeight*.9&&r.left<=innerWidth*.08&&r.top<=innerHeight*.08&&r.right>=innerWidth*.92&&r.bottom>=innerHeight*.92&&cs.display!=='none'&&cs.visibility!=='hidden'){
     // Never style the game itself or an ancestor containing the game canvas.
     if(p.matches('.game-window-positioner,.game-layer')||p.querySelector('#GAME_CANVAS'))return false;
     // Use the native M silhouette as a mask; never mask the progress container.
     if(logo!==p){
      const src=logo instanceof HTMLImageElement&&(logo.currentSrc||logo.src);
      if(src&&logoPattern.test(src)){
       logo.style.setProperty('--tg-loader101-mask',`url("${src}")`);
       logo.classList.add('tg-loader101-logo');
      }else{
       for(const [pseudo,cls] of [['::before','tg-loader101-logo-before'],['::after','tg-loader101-logo-after'],[null,'tg-loader101-logo']]){
        const bg=getComputedStyle(logo,pseudo).backgroundImage;
        if(logoPattern.test(bg)&&bg.startsWith('url(')&&(pseudo||!logo.children.length)){
         logo.style.setProperty('--tg-loader101-mask',bg);logo.classList.add(cls);break;
        }
       }
      }
     }
     p.classList.add('tg-loader99-screen');done=true;observer?.disconnect();return true;
    }
   }
   return false;
  }
  function scan(){
   queued=false;if(done)return;
   for(const e of document.querySelectorAll('img[src*="loader-image"], [style*="loader-image"]'))if(mark(e))return;
   // Some versions use the logo as a CSS background rather than an IMG.
   for(const e of document.querySelectorAll('[class*="loader" i],[id*="loader" i],[class*="loading" i],[id*="loading" i]')){
    const s=getComputedStyle(e);
    if(logoPattern.test(s.backgroundImage)||logoPattern.test(getComputedStyle(e,'::before').backgroundImage)||logoPattern.test(getComputedStyle(e,'::after').backgroundImage))if(mark(e))return;
   }
   if(document.querySelector('#GAME_CANVAS'))observer?.disconnect();
  }
  function queue(){if(!done&&!queued){queued=true;requestAnimationFrame(scan);}}
  function start(){
   (document.head||document.documentElement).append(skin);
   observer=new MutationObserver(queue);observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','src']});
   document.addEventListener('load',queue,true);document.addEventListener('DOMContentLoaded',queue,{once:true});
   setTimeout(()=>{observer.disconnect();document.removeEventListener('load',queue,true);},15000);
   queue();
  }
  if(document.documentElement)start();else document.addEventListener('readystatechange',start,{once:true});
 }
}catch(_){/* loading screen is optional; never interrupt game startup */}

function initGalaxy(){
const CSS = /* CSS */;
const root = document.documentElement;
const defaults = {enabled:true, inventory:true, tips:true, chat:true, hud:true, map:true, cursor:true, glow:true, accent:'#9ab6ff'};
let cfg = {...defaults, ...GM_getValue('galaxy-v125', GM_getValue('galaxy-v125', GM_getValue('galaxy-v125', GM_getValue('galaxy-v04', {}))))};
const sections = {inventory:'Ekwipunek',tips:'Podpowiedzi',chat:'Czat',hud:'Dolny HUD',map:'Minimapa',cursor:'Kursor PNG',glow:'Poswiata'};
let active = false;
const style = document.createElement('style'); style.id='tg-v125-style';
style.textContent=CSS+'\nhtml.tg-v2{'+Object.entries(ASSETS).map(([k,v])=>`--tg-${k}:url("${v}");`).join('')+'}';
function apply(){tgCrossEnabled93=!!(cfg.enabled&&cfg.map);root.classList.toggle('tg-v2',active && cfg.enabled); for(const k of Object.keys(sections))root.classList.toggle('tg-'+k,active && cfg.enabled && !!cfg[k]);root.classList.toggle('tg-no-glow',!cfg.glow); root.style.setProperty('--tg-accent',/^#[0-9a-f]{6}$/i.test(cfg.accent)?cfg.accent:defaults.accent);}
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
 for(const win of document.querySelectorAll('.settings-window')){
  for(const el of win.querySelectorAll('.card-button-test,.card-button-container-test > *')){
   if(/^(Ustawienia Gry|Sterowanie)$/i.test(el.textContent.trim()))el.classList.add('tg-settings-tab');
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
  const likelyWidget=isCandidate && !excluded && header.length>0 && !/^Wiadomość$/i.test(header) && !win.classList.contains('tg-message-dialog');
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
 const names=/^(Okno przelogowywania|Ekwipunek Postaci|Grupa|Gracze na mapie|Sortownik|Podgląd|Szczegóły|Podręczna mapa|Minutnik|Wykrywanie na mapie|Poszukiwani Gracze|Obserwowane zadania|Zagadka)(?:\s|$)/i;
 for(const h of document.querySelectorAll('.header-label-positioner,.header-label')){
  const text=(h.querySelector('.text')?.textContent||h.textContent).trim();
  if(!names.test(text))continue;
  // Include transparent windows, previously excluded from the detector.
  const win=h.closest('.border-window')||h.closest('.interface-element-border-window-frame');
  if(!win)continue;
  win.classList.add('tg-special-window');
  if(/^Zagadka$/i.test(text))win.classList.add('tg-riddle-window');
  if(/^(Gracze na mapie|Sortownik|Podgląd|Szczegóły|Minutnik|Wykrywanie na mapie|Poszukiwani Gracze|Obserwowane zadania|Zagadka)(?:\s|$)/i.test(text))win.classList.add('tg-new-small-window');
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
   syncLootCard(card);
  }
 }
}


// 1.3.4: identify the actual button boxes, not the shared row wrapper.
const tgLootControlSelector='button,.button,.widget-button,[role="button"],.btn-min,[class*="button"],[class*="btn"]';
function tgLootVisible(e){
 const r=e.getBoundingClientRect();
 return r.width>0&&r.height>0&&getComputedStyle(e).visibility==='visible';
}
function classifyLootControls(card){
 const cr=card.getBoundingClientRect();
 const label=[...card.querySelectorAll('.info')].find(e=>lootDecision(e.textContent)&&tgLootVisible(e));
 const top=label?label.getBoundingClientRect().bottom:cr.top+cr.height*.48;
 const candidates=[];
 for(const e of card.querySelectorAll('div,span,button,a,[role="button"]')){
  const r=e.getBoundingClientRect();
  if(r.top<top-3||r.bottom>cr.bottom+3||r.left<cr.left-3||r.right>cr.right+3||r.height<10||r.height>cr.width*.75||r.width<cr.width*.25||r.width>cr.width*1.03||!tgLootVisible(e))continue;
  if(lootDecision(e.textContent))continue;
  candidates.push({e,r,score:e.matches(tgLootControlSelector)?2:0});
 }
 // Two square controls sharing one row, left and right of the card center.
 let pair=null,best=-Infinity;
 const square=candidates.filter(({r})=>r.width<cr.width*.60&&r.width/r.height>.72&&r.width/r.height<1.38);
 for(const l of square)for(const r of square){
  if(l.e===r.e||l.e.contains(r.e)||r.e.contains(l.e))continue;
  const x=l.r,y=r.r;
  if(Math.abs(x.top-y.top)>Math.max(3,x.height*.25)||x.right>y.left+3||Math.abs(x.width-y.width)>x.width*.25||x.left+x.width/2>=cr.left+cr.width/2||y.left+y.width/2<=cr.left+cr.width/2)continue;
  const score=(l.score+r.score)*4+(x.width+y.width)/cr.width*20-Math.abs(x.top-top)/cr.width*10;
  if(score>best){best=score;pair=[l,r];}
 }
 const chosen=new Map();
 if(pair){
  chosen.set(pair[0].e,'want');chosen.set(pair[1].e,'pass');
  const bottom=Math.max(pair[0].r.bottom,pair[1].r.bottom);
  const wide=candidates.filter(({r,e})=>r.top>=bottom-3&&r.width>=cr.width*.65&&r.height>=pair[0].r.height*.65&&r.height<=pair[0].r.height*1.35&&!pair.some(p=>e.contains(p.e)||p.e.contains(e)));
  wide.sort((a,b)=>(b.score-a.score)||Math.abs(a.r.top-bottom)-Math.abs(b.r.top-bottom)||b.r.width-a.r.width);
  if(wide.length)chosen.set(wide[0].e,'need');
 }
 // Clear obsolete marks, including marks previously placed on shared ancestors.
 for(const e of card.querySelectorAll('[data-tg-loot-choice]'))if(!chosen.has(e)){delete e.dataset.tgLootChoice;delete e.dataset.tgFilterState;}
 for(const [e,kind] of chosen)if(e.dataset.tgLootChoice!==kind)e.dataset.tgLootChoice=kind;
 return [...chosen.keys()];
}
function lootDecision(text){
 const t=text.trim().toLowerCase().replace(/\s+/g,' ');
 if(/^(nie chcę|nie chce)$/.test(t))return 'pass';
 if(/^(chcę bardzo|chce bardzo|bardzo chcę|koniecznie|koniecznie potrzebuję|koniecznie chcę|potrzebuję)$/.test(t))return 'need';
 if(/^(chcę|chce)$/.test(t))return 'want';
 return '';
}
function syncLootCard(card){
 const controls=classifyLootControls(card);
 if(!controls.length)return;
 const labels=[...card.querySelectorAll('.info,div,span,label,p')].filter(e=>lootDecision(e.textContent)&&!e.closest('[data-tg-loot-choice]')&&tgLootVisible(e));
 const info=labels.filter(e=>e.matches('.info')||e.closest('.info'));
 const decisions=[...new Set((info.length?info:labels).map(e=>lootDecision(e.textContent)))];
 let choice=decisions.length===1?decisions[0]:'';
 if(!choice){
  const native=controls.filter(e=>e.matches('.active,.selected,.checked,.pressed,.chosen,.is-active,.is-selected,[aria-pressed=true],[aria-checked=true],[data-selected=true],:has(input:checked)'));
  if(native.length===1)choice=native[0].dataset.tgLootChoice;
 }
 // Never dim all available controls if the decision cannot be matched.
 if(!controls.some(e=>e.dataset.tgLootChoice===choice))choice='';
 for(const e of controls){
  const state=!choice?'unknown':e.dataset.tgLootChoice===choice?'on':'off';
  if(e.dataset.tgFilterState!==state)e.dataset.tgFilterState=state;
 }
}
function syncLootFilter(){for(const card of document.querySelectorAll('.loot-window .loot-item-wrapper'))syncLootCard(card);}
// Coalesce native changes per card. No speculative state or delayed manual override.
const tgLootDirty=new Set();let tgLoot91Frame=0;
function tgQueueLootCard(card){
 if(!card)return;
 tgLootDirty.add(card);
 if(!tgLoot91Frame)tgLoot91Frame=requestAnimationFrame(()=>{
  tgLoot91Frame=0;
  if(active&&cfg.enabled)for(const c of tgLootDirty)if(c.isConnected)syncLootCard(c);
  tgLootDirty.clear();
 });
}
root.addEventListener('click',ev=>{
 if(active&&cfg.enabled&&ev.target instanceof Element)tgQueueLootCard(ev.target.closest('.loot-window .loot-item-wrapper'));
},true);
const lootStateObserver=new MutationObserver(records=>{
 if(!active||!cfg.enabled)return;
 for(const r of records){
  const e=r.target.nodeType===1?r.target:r.target.parentElement;
  if(!e)continue;
  const card=e.closest('.loot-window .loot-item-wrapper');
  if(card){tgQueueLootCard(card);continue;}
  for(const n of r.addedNodes)if(n instanceof Element){
   if(n.matches('.loot-window .loot-item-wrapper'))tgQueueLootCard(n);
   for(const c of n.querySelectorAll('.loot-window .loot-item-wrapper'))tgQueueLootCard(c);
  }
 }
});
lootStateObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-pressed','aria-checked','data-selected','checked']});
function styleMessageInset(win){
 const wr=win.getBoundingClientRect();
 if(!wr.width||!wr.height)return;
 const control='.button,.widget-button,button,[role="button"],.btn';
 const header='.header-label-positioner,.header-label,.close-button';
 const nodes=[...win.querySelectorAll('div,section')];
 const candidates=nodes.filter(e=>{
  if(e.closest(header)||e.closest(control)||e.querySelector(header))return false;
  const r=e.getBoundingClientRect();
  return r.width>=wr.width*.70&&r.width<=wr.width-8&&r.height>=45&&r.height<=wr.height-12&&r.top>=wr.top+15&&r.bottom<=wr.bottom+1;
 });
 // Prefer the visible dark rectangle itself; it may be a decorative sibling.
 const score=e=>{const r=e.getBoundingClientRect(), st=getComputedStyle(e);
  const dark=st.backgroundColor.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/);
  const painted=dark&&+dark[1]<40&&+dark[2]<55&&+dark[3]<80;
  return (painted?90:0)+(e.querySelector(control)?20:0)+(e.textContent.trim().length>35?15:0)-Math.abs(wr.width-r.width-44)-Math.abs(r.top-wr.top-34);
 };
 candidates.sort((a,b)=>score(b)-score(a));
 const target=candidates[0]||win.querySelector('.content');
 for(const e of win.querySelectorAll('.tg-message-inset-surface'))if(e!==target)e.classList.remove('tg-message-inset-surface');
 if(target)target.classList.add('tg-message-inset-surface');
}
function markCleanFooterWindows(){
 const names=/^(Dziennik zadań|Świat|Społeczność|Umiejętności|Konfiguracja|Rzemiosło|Premium|Konsola|Podgląd)$/i;
 for(const h of document.querySelectorAll('.header-label-positioner,.header-label')){
  const text=(h.querySelector('.text')?.textContent||h.textContent).trim();
  const dialog=/^(Wiadomość|Wylogowywanie|Przelogowywanie)$/i.test(text);
  if(!names.test(text)&&!dialog)continue;
  const win=h.closest('.border-window')||h.closest('.interface-element-border-window-frame');
  if(win&&dialog){win.classList.add('tg-clean-dialog-inset');win.classList.toggle('tg-message-dialog',/^Wiadomość$/i.test(text));if(/^Wiadomość$/i.test(text)){win.classList.remove('tg-widget-window');styleMessageInset(win);}continue;}
  if(win){win.classList.add('tg-clean-footer-window');if(/^Konsola$/i.test(text))win.classList.add('tg-console76');}
 }
}
function alignGalaxyTopHud(){
 for(const hud of document.querySelectorAll('.layer.interface-layer .positioner.top .hud-container')){
  // Measure original controls first. Do not reparent or overwrite native positioning.
  hud.classList.remove('tg-hud41','tg-hud41-static');
  for(const e of hud.querySelectorAll('[data-tg41-role]'))e.removeAttribute('data-tg41-role');
  if(!cfg.hud)continue;
  const b=hud.getBoundingClientRect(); if(b.width<200||b.height<28)continue;
  const W=Math.min(b.width*.99,window.innerWidth*.82), H=Math.max(b.height*1.16,68), L=(b.width-W)/2, T=-Math.max(0,b.top);
  const norm=e=>{const r=e.getBoundingClientRect();return {x:(r.left+r.width/2-b.left)/b.width,y:(r.top+r.height/2-b.top)/b.height,w:r.width,h:r.height};};
  const all=[...hud.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),st=getComputedStyle(e);return r.width>2&&r.height>2&&r.width<b.width*.96&&r.height<b.height*.85&&st.display!=='none'&&st.visibility!=='hidden';});
  const leaves=all.filter(e=>e.textContent.trim()&&!Array.from(e.children).some(c=>c.textContent.trim()));
  const used=new Set();
  const choose=(arr,x,y)=>arr.filter(e=>!used.has(e)&&![...used].some(u=>u.contains(e)||e.contains(u))).sort((a,c)=>{const d=e=>{const p=norm(e);return Math.abs(p.x-x)+1.4*Math.abs(p.y-y);};return d(a)-d(c);})[0];
  const put=(e,role,x,y)=>{if(!e||used.has(e)||[...used].some(u=>u.contains(e)||e.contains(u)))return;e.style.setProperty('--tg41-x','0px');e.style.setProperty('--tg41-y','0px');e.dataset.tg41Role=role;const r=e.getBoundingClientRect();used.add(e);e.style.setProperty('--tg41-x',`${b.left+L+W*x-r.left-r.width/2}px`);e.style.setProperty('--tg41-y',`${b.top+T+H*y-r.top-r.height/2}px`);e.dataset.tg41Role=role;};
  const text=e=>e.textContent.trim();
  const numeric=e=>/^[+-]?\s*\d(?:[\d\s.,’']*\d)?\s*(?:g|k|m|b|t|kk|mln|mld|zł|sł|sl)?$/iu.test(text(e));
  const coords=leaves.find(e=>/^\(\s*\d+\s*,\s*\d+\s*\)$/.test(text(e)));
  const nick=choose(leaves.filter(e=>norm(e).y<.38&&!numeric(e)&&text(e).length>2),.5,.18);
  const middle=leaves.filter(e=>norm(e).y>.25&&norm(e).y<.75&&!numeric(e)&&e!==coords&&e!==nick&&text(e).length>1);
  const map=choose(middle.filter(e=>norm(e).x<.58),.34,.52);
  const world=choose(middle.filter(e=>norm(e).x>.60),.79,.52);
  const currency=(selector,left)=>choose(leaves.filter(e=>e.closest(selector)&&numeric(e)),left?.40:.75,.84)||choose(leaves.filter(e=>numeric(e)&&norm(e).y>.55&&(left?norm(e).x<.57:norm(e).x>.57)),left?.40:.75,.84);
  const gold=currency('.herogold',true), credits=currency('.herocredits',false);
  // Use native layout with neutral artwork only when the main text anchors are unknown.
  if(!nick||!map||!coords||!world)continue;
  const reserved=[nick,map,coords,world,gold,credits].filter(Boolean);
  const controls=all.filter(e=>{if(reserved.some(u=>u===e||u.contains(e)||e.contains(u)))return false;const p=norm(e),cl=typeof e.className==='string'?e.className:'';return p.w>=10&&p.w<=36&&p.h>=10&&p.h<=36&&p.y>.53&&(/plus|button|btn|add|credit|gold/i.test(cl)||e.matches('button,[role=button]')||text(e)==='+');});
  const plus1=choose(controls.filter(e=>norm(e).x<.55),.25,.83), plus2=choose(controls.filter(e=>norm(e).x>=.55),.59,.83);
  const dots=all.filter(e=>{const p=norm(e);return !text(e)&&p.x<.22&&p.y>.28&&p.y<.75&&p.w>=8&&p.w<=25&&p.h>=8&&p.h<=25;});
  const dot=choose(dots,.10,.53);
  // Do not display baked icons or move controls unless every live field was identified.
  // Missing optional controls must not prevent alignment of the other fields.
  hud.style.setProperty('--tg41-currency-width',Math.round(W*.215)+'px');hud.style.setProperty('--tg41-width',W+'px');hud.style.setProperty('--tg41-height',H+'px');hud.style.setProperty('--tg41-left',L+'px');hud.style.setProperty('--tg41-top',T+'px');hud.style.setProperty('--tg41-map-width',Math.round(W*.245)+'px');
  const isStatic=getComputedStyle(hud).position==='static';
  hud.classList.toggle('tg-hud41-static',isStatic);hud.classList.add('tg-hud41');
  put(nick,'nick',.50,.175);put(map,'map',.278,.435);put(coords,'coords',.505,.44);put(world,'world',.75,.435);
  put(gold,'gold',.329,.672);put(credits,'credits',.754,.672);put(plus1,'plus1',.169,.665);put(plus2,'plus2',.598,.665);put(dot,'dot',.123,.435);
  hud.classList.toggle('tg-hud41-static',isStatic);hud.classList.add('tg-hud41');
 }
}


// Recolour actual rendered text, without touching tooltip layout or visibility.
const tgTipRoot = '.tip-wrapper[data-type="t_item"],.t_item,.tip-wrapper:has(.item-head)';
let tgTipFrame=0;
function tgTipPalette(){
 for(const tip of document.querySelectorAll('.tip-wrapper.normal-tip')){
  if(tip.matches('.t_item,.t-leg,.t-her,.t-uni,.t-art')||tip.getAttribute('data-type')==='t_item'||tip.querySelector('.item-head,.t_item'))continue;
  const old=tip.style.getPropertyValue('box-shadow');
  if(!old.includes('--tg-normal-shadow95')){
   const fallback=old||getComputedStyle(tip).boxShadow||'none';
   tip.style.setProperty('box-shadow',`var(--tg-normal-shadow95, ${fallback})`,'important');
  }
 }
 const roots=[...document.querySelectorAll(tgTipRoot)].filter(e=>!e.parentElement?.closest(tgTipRoot));
 for(const tip of roots){
  const marked=tip.querySelectorAll('[data-tg-tip-tone]');
  for(const e of marked)e.removeAttribute('data-tg-tip-tone');
  if(!active||!cfg.enabled||!cfg.tips||!tip.getClientRects().length)continue;
  const changes=[];
  for(const e of tip.querySelectorAll('*')){
   if(!(e instanceof HTMLElement)||e.matches('script,style,input,button,textarea,select')||e.closest('button,input,textarea,select'))continue;
   if(!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
   const text=e.textContent.trim();
   if(!text||/^(Pospolity|Unikatowy|Heroiczny|Legendarny|Artefakt|Ulepszony|Zwykły)$/i.test(text))continue;
   const st=getComputedStyle(e), rgb=st.color.match(/^rgba?\(\s*(\d+(?:\.\d+)?)[, ]+\s*(\d+(?:\.\d+)?)[, ]+\s*(\d+(?:\.\d+)?)/);
   if(!rgb)continue;
   const [r,g,b]=rgb.slice(1).map(Number), hi=Math.max(r,g,b), lo=Math.min(r,g,b), spread=hi-lo;
   const warm=r>b+22&&g>b+12;
   // Keep rarity/name colours in the header and rarity label itself.
   if(e.closest('.item-head,.item-name,.item-title,.item-rarity,.rarity'))continue;
   if(hi<65)continue;
   let tone;
   if(/^W dniu\b|^Zdobyto\b/i.test(text))tone='history';
   else if(e.closest('.item-description,.item-lore,.flavor-text,.flavour-text')||(warm&&spread<110&&hi<245&&text.length>35))tone='lore';
   else if(r>g+55&&r>b+25&&g<150)tone='danger';
   else if(g>r+22&&g>b+12)tone='special';
   else if(warm&&spread>=45)continue; // Preserve original rarity-specific numeric highlights.
   else if(b>r+30&&b>g+20)continue; // Preserve native blue and purple semantic highlights.
   else if(spread<45|| (b>=g&&g>=r&&spread<85))tone=hi<170?'muted':'text';
   if(tone)changes.push([e,tone]);
  }
  for(const [e,tone] of changes)e.setAttribute('data-tg-tip-tone',tone);
 }
}
function queueTgTipPalette(){if(!tgTipFrame)tgTipFrame=requestAnimationFrame(()=>{tgTipFrame=0;tgTipPalette();});}
const tgTipWatch=tgTipRoot+',.tip-wrapper.normal-tip';
const tgTipObserver=new MutationObserver(records=>{
 if(records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return el?.closest(tgTipWatch)||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches(tgTipWatch)||n.querySelector(tgTipWatch)));}))queueTgTipPalette();
});
tgTipObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','data-type','data-item-type','color']});
// Tooltip observer handles actual tooltip changes; no full tooltip scan on pointerover.
queueTgTipPalette();


// Galaxy chat palette: classify native message rows without modifying their contents.
const tgChatTypes = [
 ['clan',/\[(?:klanowy|klan)\]/i], ['private',/\[(?:prywatny|prywatna|szept)\]/i],
 ['group',/\[(?:grupowy|grupa)\]/i], ['system',/\[(?:systemowy|system)\]/i],
 ['trade',/\[(?:handlowy|handel)\]/i], ['global',/\[(?:globalny|światowy|ogólny)\]/i],
 ['local',/\[(?:lokalny|lokalnie)\]/i], ['friends',/\[(?:przyjaciele|przyjacielski)\]/i],
 ['alliance',/\[(?:sojuszniczy|sojusz)\]/i], ['ad',/\[(?:reklama|ogłoszenie)\]/i]
];
const tgChatClass={clan:'clan|guild|klan',private:'private|whisper|priv',group:'party|group|grup',system:'system',trade:'trade|handl',global:'global|world|public',local:'local|lokal',friends:'friend',alliance:'alliance|ally|sojusz',ad:'advert|reklama'};
function tgVisibleChatText(el){return (el.innerText||el.textContent||'').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ').trim();}
function tgIsLocationLabel(el){
 const text=tgVisibleChatText(el);
 if(!text||text.length>220||/^\s*\[|\b\d{1,2}:\d{2}:\d{2}\b/.test(text)||tgChatTypes.some(([,re])=>re.test(text)))return false;
 if(/^[-–—−]\s*[^-–—−].*?\s*[-–—−]$/u.test(text))return true;
 const cls=String(el.className||'');
 if(/(?:map|location|loc)[_-]?(?:change|name|separator|label)|(?:change|separator)[_-]?(?:map|location)/i.test(cls))return true;
 const st=getComputedStyle(el);
 const centered=st.textAlign==='center'||getComputedStyle(el.parentElement||el).textAlign==='center';
 const italic=/italic|oblique/.test(st.fontStyle)||el.matches('i,em')||!!el.querySelector('i,em');
 return centered&&italic&&!el.querySelector('a,button,input,[contenteditable=true]');
}
function tgLocationRow(row){
 if(tgIsLocationLabel(row))return true;
 const text=tgVisibleChatText(row);
 if(tgChatTypes.some(([,re])=>re.test(text))||/^\s*\[?\d{1,2}:\d{2}:\d{2}/.test(text))return false;
 return [...row.querySelectorAll('div,span,p,i,em,font,b,strong,li')].some(el=>tgVisibleChatText(el)===text&&tgIsLocationLabel(el));
}
function tgMarkLocationLabels(){
 for(const pane of document.querySelectorAll('.new-chat-window')){
  for(const row of pane.querySelectorAll('.new-chat-message')){
   if(tgLocationRow(row)){
    row.setAttribute('data-tg-location-label','');row.dataset.tgChatKind='location';
   }else if(row.hasAttribute('data-tg-location-label')){row.removeAttribute('data-tg-location-label');tgChatPaint(row);}
  }
  for(const el of pane.querySelectorAll('.chat-message-wrapper div,.chat-message-wrapper span,.chat-message-wrapper p,.chat-message-wrapper i,.chat-message-wrapper em')){
   if(el.closest('.new-chat-message,.chat-input-wrapper,a,button,input,[contenteditable=true]'))continue;
   if(tgIsLocationLabel(el)&&!el.querySelector('.new-chat-message'))el.setAttribute('data-tg-location-label','');
   else el.removeAttribute('data-tg-location-label');
  }
 }
}
function tgChatPaint(row){
 const text=row.textContent.trim().slice(0,130);
 let type=tgChatTypes.find(([k,re])=>re.test(text))?.[0];
 if(!type){const hint=[row.className,row.getAttribute('data-channel'),row.getAttribute('data-type')].join(' ');type=Object.keys(tgChatClass).find(k=>new RegExp('(?:^|[\\s_-])(?:'+tgChatClass[k]+')(?:$|[\\s_-])','i').test(hint));}
 row.removeAttribute('data-tg-chat-kind');
 const old=row.querySelectorAll('[data-tg-chat-tone]');for(const el of old)el.removeAttribute('data-tg-chat-tone');
 // Location separators can contain nonbreaking spaces or no spaces around dashes.
 if(tgLocationRow(row)) {
  row.dataset.tgChatKind='location';
  row.setAttribute('data-tg-location-label','');
  return;
 }
 row.removeAttribute('data-tg-location-label');
 if(!type||type==='ad')return;
 if(type==='local'&&!/\[(?:lokalny|lokalnie)\]|\b\d{1,2}:\d{2}:\d{2}\b|:\s*\S/i.test(tgVisibleChatText(row)))return;
 // Read native colours before applying ours. Keep red enemy names, links and special highlights.
 const base=getComputedStyle(row).color;
 const list=[];
 for(const el of row.querySelectorAll('*')){
  if(!(el instanceof HTMLElement)||el.closest('a,button,input,[role=button],.item-link')||!el.textContent.trim())continue;
  const c=getComputedStyle(el).color; const m=c.match(/rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/);if(!m)continue;
  const [r,g,b]=m.slice(1).map(Number);
  if((r>g+55&&r>b+40)||(r>170&&g>110&&b<90&&type!=='trade'&&type!=='ad')){list.push([el,'native']);continue;}
  if(c===base||type==='clan'&&(g>r&&g>b)||el.matches('span,font,b,strong,div'))list.push([el,'channel']);
 }
 row.dataset.tgChatKind=type;
 for(const [el,tone] of list)el.dataset.tgChatTone=tone;
}
const tgChatRows='.new-chat-window .new-chat-message';
let tgChatFrame=0;const tgChatPending=new Set();
function tgChatQueue(node){if(!(node instanceof Element))return;const row=node.closest(tgChatRows);if(row)tgChatPending.add(row);for(const r of node.querySelectorAll(tgChatRows))tgChatPending.add(r);if(!tgChatFrame&&(tgChatPending.size||node.closest('.new-chat-window')||node.querySelector('.new-chat-window')))tgChatFrame=requestAnimationFrame(()=>{tgChatFrame=0;for(const r of tgChatPending)if(r.isConnected)tgChatPaint(r);tgChatPending.clear();tgMarkLocationLabels();});}
const tgChatObserver=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData'){tgChatQueue(r.target.parentElement);continue;}for(const n of r.addedNodes)tgChatQueue(n.nodeType===1?n:n.parentElement);if(r.target instanceof Element&&r.target.closest(tgChatRows))tgChatQueue(r.target);}});
tgChatObserver.observe(root,{subtree:true,childList:true,characterData:true});tgChatQueue(root);
setInterval(()=>{if(active&&cfg.enabled&&cfg.chat)tgMarkLocationLabels();},1200);


// 1.2.53: use the same palette for the native channel picker and composer.
const tgComposerSelector='.chat-input-wrapper';
function tgComposerKind(text){
 const clean=text.trim().replace(/\s*\/[a-ząćęłńóśźż]+\s*$/iu,'').trim().replace(/^\[/,'').replace(/\]$/,'').replace(/[×✕✖]$/,'').trim();
 return tgChatTypes.find(([k,re])=>re.test('['+clean+']'))?.[0];
}
function tgComposerMark(el,kind){if(kind){if(el.dataset.tgComposerKind!==kind)el.dataset.tgComposerKind=kind;}else if(el.hasAttribute('data-tg-composer-kind'))el.removeAttribute('data-tg-composer-kind');}
function tgComposerSync(){
 for(const wrap of document.querySelectorAll(tgComposerSelector)){
  const menu='.menu-card .card-list,.input-channel-item,.chat-config-wrapper';
  const field='.magic-input-wrapper,input,textarea,[contenteditable="true"]';
  const candidates=[...wrap.querySelectorAll('.control-wrapper *, .chat-channel-card, .input-channel-item')].filter(e=>e instanceof HTMLElement&&!e.closest(field));
  let selected=null;
  for(const el of candidates){
   if(el.childElementCount>3)continue;
   const kind=tgComposerKind(el.textContent);
   if(!kind)continue;
   if([...el.children].some(c=>tgComposerKind(c.textContent)))continue;
   tgComposerMark(el,kind);
   if(!el.closest(menu)&&el.getClientRects().length)selected=kind;
  }
  if(!selected){const current=wrap.querySelector('.input-channel-item.active,.input-channel-item.selected,[aria-selected="true"]');if(current)selected=tgComposerKind(current.textContent);}
  // The dropdown includes shortcut labels, sometimes in separate child spans.
  for(const item of wrap.querySelectorAll('.card-list .input-channel-item,.card-list > *, .card-list .option')){
   const kind=tgComposerKind(item.textContent);
   if(kind)tgComposerMark(item,kind);
  }
  tgComposerMark(wrap,selected);
  for(const el of wrap.querySelectorAll('[data-tg-composer-kind]'))if(!tgComposerKind(el.textContent)&&!el.matches(field))tgComposerMark(el,null);
 }
}
let tgComposerFrame=0;
function tgComposerQueue(){if(!tgComposerFrame)tgComposerFrame=requestAnimationFrame(()=>{tgComposerFrame=0;tgComposerSync();});}
const tgComposerObserver=new MutationObserver(records=>{if(records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return el?.closest(tgComposerSelector)||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches(tgComposerSelector)||n.querySelector(tgComposerSelector)));}))tgComposerQueue();});
tgComposerObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','aria-selected','data-channel']});
document.addEventListener('click',tgComposerQueue,true);document.addEventListener('focusin',tgComposerQueue,true);document.addEventListener('input',tgComposerQueue,true);tgComposerQueue();


// 1.2.62: read the native PvP indicator; never infer PvP from local clock.
const tgOrbImages=new Map(),tgOrbCache=new Map();
function tgOrbHue(r,g,b){
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
 if(max<65||d<35||d/max<.38)return null;
 let h=max===r?60*((g-b)/d):max===g?60*((b-r)/d+2):60*((r-g)/d+4);h=(h+360)%360;
 return h<12||h>=345?'red':h<39?'orange':h<78?'yellow':h<165?'green':null;
}
function tgOrbNative(el){
 const st=getComputedStyle(el), cls=String(el.className||'');
 const named=cls.match(/(?:^|[\s_-])(?:pvp|map|zone|color)[_-]?(green|yellow|red|orange)(?:$|[\s_-])/i)||cls.match(/(?:^|\s)(green|yellow|red|orange)(?:$|\s)/i);
 if(named)return named[1].toLowerCase();
 const url=(el.tagName==='IMG'?el.currentSrc||el.src:st.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1]);
 if(!url){const rgb=st.backgroundColor.match(/\d+/g);return rgb?tgOrbHue(...rgb.slice(0,3).map(Number)):null;}
 const key=[url,st.backgroundPosition,st.backgroundSize,el.clientWidth,el.clientHeight].join('|');
 if(tgOrbCache.has(key))return tgOrbCache.get(key);
 let img=tgOrbImages.get(url);if(!img){img=new Image();img.crossOrigin='anonymous';img.src=url;tgOrbImages.set(url,img);return null;}
 if(!img.complete||!img.naturalWidth)return null;
 try{
 const w=el.clientWidth||el.offsetWidth,h=el.clientHeight||el.offsetHeight;if(!w||!h)return null;
 const dim=(v,base,n)=>v.endsWith('%')?parseFloat(v)*base/100:v.endsWith('px')?parseFloat(v):n;
 const sizes=st.backgroundSize.split(/\s+/);let iw=dim(sizes[0],w,img.naturalWidth),ih=dim(sizes[1]||'auto',h,img.naturalHeight*iw/img.naturalWidth);
 if(sizes[0]==='auto'&&sizes[1]&&sizes[1]!=='auto')iw=img.naturalWidth*ih/img.naturalHeight;
 if(el.tagName==='IMG'){iw=w;ih=h;}
 const pos=st.backgroundPosition.split(/\s+/),offset=(v,space)=>v?.endsWith('%')?parseFloat(v)*space/100:parseFloat(v)||0;
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,el.tagName==='IMG'?0:offset(pos[0],w-iw),el.tagName==='IMG'?0:offset(pos[1],h-ih),iw,ih);
 const pixels=ctx.getImageData(0,0,w,h).data,counts={green:0,yellow:0,red:0,orange:0};
 for(let y=Math.floor(h*.2);y<Math.ceil(h*.8);y++)for(let x=Math.floor(w*.2);x<Math.ceil(w*.8);x++){const i=(y*w+x)*4;if(pixels[i+3]<150)continue;const tone=tgOrbHue(pixels[i],pixels[i+1],pixels[i+2]);if(tone)counts[tone]++;}
 const rank=Object.entries(counts).sort((a,b)=>b[1]-a[1]);const result=rank[0][1]>=3&&rank[0][1]>rank[1][1]*1.3?rank[0][0]:null;tgOrbCache.set(key,result);return result;
 }catch{tgOrbCache.set(key,null);return null;}
}
function tgOrbSync(){
 for(const el of document.querySelectorAll('.hud-container [data-tg41-role="dot"],.hud-container [data-tg-orb]')){
  el.removeAttribute('data-tg-orb');if(!active||!cfg.enabled||!cfg.hud||el.dataset.tg41Role!=='dot')continue;
  const tone=tgOrbNative(el);if(tone)el.dataset.tgOrb=tone;
 }
}
setInterval(tgOrbSync,250);


// 1.2.66: native lag-N classes select the icon directly in CSS.


let tg41Frame=0;
function queueGalaxyTopHud(){if(!tg41Frame)tg41Frame=requestAnimationFrame(()=>{tg41Frame=0;if(active&&cfg.enabled){alignGalaxyTopHud();tgOrbSync();}});}
const tg41TextObserver=new MutationObserver(records=>{if(records.some(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;return el?.closest('.hud-container')||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.hud-container')||n.querySelector('.hud-container')));}))queueGalaxyTopHud();});
tg41TextObserver.observe(root,{subtree:true,characterData:true,childList:true});
window.addEventListener('resize',queueGalaxyTopHud);
window.addEventListener('pageshow',queueGalaxyTopHud);

// Shop footer: raise the native stacking branches, never move or reparent controls.
function fixShopFooter(){
 for(const pane of document.querySelectorAll('.shop-wrapper')){
  const win=pane.closest('.border-window')||pane;
  const title=(win.querySelector('.header-label-positioner')?.textContent||'').trim();
  if(title && title!=='Sklep')continue;
  const wr=win.getBoundingClientRect(); if(wr.width<200||wr.height<200)continue;
  const leaves=[...win.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&e.childElementCount===0&&/^(Dokup złoto|Odzyskaj przedmioty|Brakuje Ci złota\?)$/i.test(e.textContent.trim())&&e.getClientRects().length);
  const controls=leaves.filter(e=>/^(Dokup złoto|Odzyskaj przedmioty)$/i.test(e.textContent.trim()));
  if(!controls.length)continue;
  win.classList.add('tg-shop56');
  const targets=new Set();
  for(const leaf of leaves){
   let node=leaf.closest('.button,.widget-button,button,[role="button"]')||leaf;
   if(!win.contains(node))node=leaf;
   const r=node.getBoundingClientRect();if(r.top<wr.top+wr.height*.72)continue;
   targets.add(node);
  }
  for(const e of win.querySelectorAll('.bottom-wrapper,.bottom-bar-wrapper,.bottom-bar,.shop-footer,.shop-bottom-panel,.bottom-row-panel,.interface-element-bottom-bar-background,.interface-element-bottom-bar-background-stretch')){
   const r=e.getBoundingClientRect();if(r.width>wr.width*.5&&r.height>0&&r.height<wr.height*.23&&r.top>wr.top+wr.height*.72)targets.add(e);
  }
  const path=new Set();
  for(const e of targets){for(let a=e;a&&a!==win;a=a.parentElement){path.add(a);}}
  for(const e of win.querySelectorAll('.tg-shop56-path,.tg-shop56-static'))if(!path.has(e))e.classList.remove('tg-shop56-path','tg-shop56-static');
  for(const e of path){
   const st=getComputedStyle(e);
   // z-index on a positioned node/flex item is sufficient; avoid changing containing blocks.
   const parentDisplay=getComputedStyle(e.parentElement).display;
   if(st.position!=='static'||/flex|grid/.test(parentDisplay))e.classList.add('tg-shop56-path');
   else if(targets.has(e)&&!e.querySelector('*'))e.classList.add('tg-shop56-static');
  }
  // Lower only competing decorative/content branches, not the actual controls.
  for(const e of win.querySelectorAll('.shop-content,.shop-background,.paper-1,.paper-2,.content')){
   if(path.has(e)||[...targets].some(t=>t.contains(e)))continue;
   if([...targets].some(t=>{const a=e.getBoundingClientRect(),b=t.getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}))e.classList.add('tg-shop56-behind');
  }
 }
}

// 1.2.79: mark native decorative surfaces once; never classify our own replacement as native.
function fixWidgetEditorBar(){
 const roots=[...document.querySelectorAll('.layer.interface-layer .positioner.bottom,.bottom.positioner,.layer.interface-layer .main-column,.layer.interface-layer .positioner.left,.layer.interface-layer .positioner.right')];
 const avoid='.bottom-panel-of-bottom-positioner,.lagmeter,.hp-indicator-wrapper,.usable-slot,.item,.border-window,.new-chat-window,.inventory_wrapper,.widget-button,.button,.chat-input-wrapper,.scrollbar-wrapper,.equipment-wrapper-outline,.bags-navigation';
 for(const scope of roots) for(const e of scope.querySelectorAll('div,span')){
  if(e.matches('.tg-tray79,.tg-tray-slot79')||e.closest(avoid))continue;
  const r=e.getBoundingClientRect();
  if(r.width<20||r.height<15||r.height>145||r.bottom<innerHeight-115||r.top<innerHeight-155)continue;
  const st=getComputedStyle(e), cls=String(e.className||'');
  if(!st.backgroundImage.includes('url(')||st.backgroundImage.includes('data:image'))continue;
  if(e.children.length||e.textContent.trim())continue;
  const decor=/background|graphic|wood|frame|decor|slot|(?:^|[-_ ])bg(?:$|[-_ ])/i.test(cls);
  if(!decor&&r.width<100)continue;
  if(r.width<70){if(/slot|background|graphic/i.test(cls))e.classList.add('tg-tray-slot79');continue;}
  if(r.width>innerWidth*.7)continue;
  e.classList.add('tg-tray79');
  // Clip only wide curved side surfaces, not small sprite pieces.

 }

 // All fragments on either side share one screen-space outline, not independent local polygons.
 const surfaces=[...document.querySelectorAll('.tg-tray79')].map(e=>({e,r:e.getBoundingClientRect()})).filter(o=>o.r.width>=70&&o.r.height>=15);
 const wide=surfaces.filter(o=>o.r.width>=200&&o.r.height>=65);
 const bg=document.querySelector('.layer.interface-layer .positioner.bottom .bg');
 const br=bg?.getBoundingClientRect();
 const baseY=br&&br.height>10&&br.height<100?br.top:innerHeight-65;
 const visibleWide=wide.some(o=>o.r.bottom>baseY && o.r.top<baseY-12);
 root.classList.toggle('tg-tray82-expanded',visibleWide);
 const texW=Math.max(innerWidth,(br?.height||65)*2048/112),texH=texW*112/2048;
 const texX=(innerWidth-texW)/2;
 const texY=baseY+((br?.height||65)-texH)/2;
 for(const b of document.querySelectorAll('.layer.interface-layer .positioner.bottom .bg')){
  const q=b.getBoundingClientRect();
  b.style.setProperty('--tg-tray82-base-size',`${texW}px ${texH}px`);
  b.style.setProperty('--tg-tray82-base-pos',`${texX-q.left}px ${texY-q.top}px`);
 }
 const extent=Math.max(200,...wide.map(({r})=>r.left+r.width/2<innerWidth/2?r.right:innerWidth-r.left));
 const width=Math.min(innerWidth*.45,extent);
 const topY=wide.length?Math.min(...wide.map(o=>o.r.top)):baseY-55;
 const rise=Math.max(0,baseY-topY);
 const start=width*.68,end=width*.89;
 for(const {e,r} of surfaces){
  const set=(k,v)=>{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v);};
  if(!wide.length||rise<12){e.style.removeProperty('--tg-tray-clip');e.style.removeProperty('--tg-tray-edge');}

  const left=r.left+r.width/2<innerWidth/2;
  // Convert the desired screen-space outline into native local coordinates.
  // The left native tray may already be mirrored by its own or an ancestor transform.
  let matrix=new DOMMatrix();
  for(let n=e;n instanceof HTMLElement;n=n.parentElement){
   const cs=getComputedStyle(n);
   try {
    let local=cs.transform==='none'?new DOMMatrix():new DOMMatrix(cs.transform);
    if(cs.scale&&cs.scale!=='none'){
     const parts=cs.scale.split(/\s+/).map(v=>parseFloat(v)/(v.endsWith('%')?100:1));
     if(Number.isFinite(parts[0]))local=new DOMMatrix().scale(parts[0],parts[1]??parts[0]).multiply(local);
    }
    matrix=local.multiply(matrix);
   }catch(_){}
  }
  const flipX=matrix.a<0;
  const sx=r.width/(e.offsetWidth||r.width),sy=r.height/(e.offsetHeight||r.height);
  set('--tg-tray-texture-size',`${texW/sx}px ${texH/sy}px`);
  set('--tg-tray-texture-position',`${(flipX?r.right-texX-texW:texX-r.left)/sx}px ${(texY-r.top)/sy}px`);
  set('--tg-tray82-image',flipX?'var(--tg-galaxy-bottom-mirror)':'var(--tg-galaxy-bottom)');
  if(!wide.length||rise<12)continue;
  const x=v=>{const screenX=left?v:innerWidth-v;return (flipX?r.right-screenX:screenX-r.left)/sx;};
  const y=v=>(v-r.top)/sy;
  const pts=[[0,topY],[start,topY]];
  for(let i=1;i<=16;i++){const t=i/16;pts.push([start+(end-start)*t,topY+rise*t*t*(3-2*t)]);}
  pts.push([width+2,baseY]);
  const outline=pts.map(([xx,yy])=>`${x(xx).toFixed(2)},${y(yy).toFixed(2)}`).join(' ');
  const poly=[...pts,[width+2,innerHeight+20],[0,innerHeight+20]].map(([xx,yy])=>`${x(xx).toFixed(2)}px ${y(yy).toFixed(2)}px`).join(',');
  set('--tg-tray-clip',`polygon(${poly})`);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${r.width/sx}" height="${r.height/sy}" viewBox="0 0 ${r.width/sx} ${r.height/sy}"><polyline points="${outline}" fill="none" stroke="#202d4b" stroke-width="3"/><polyline points="${outline}" fill="none" stroke="#51668d" stroke-width="1"/></svg>`;
  set('--tg-tray-edge',`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
 }
}
function fixHudBackdrop(){
 fixWidgetEditorBar();
 fixShopFooter();
 queueGalaxyTopHud();
 for(const el of document.querySelectorAll('.bottom-panel-of-bottom-positioner .bottom-panel-graphic')){
  if(getComputedStyle(el).position==='static')el.classList.add('tg-hud-relative');
 }
}
// 1.2.91: replace the native pointing image in its original CSS declarations.
// Keep original cascade, hover selectors, media conditions and disabled-theme fallback.
const tgPointerSheets=new WeakMap();
const tgPointerNative=/\/img\/gui\/cursor\/5n\.cur(?:[?#"')]|$)/i;
const tgPointerFile=/(?:^|\/)5n\.cur(?:[?#"')]|$)/i;
function tgPatchPointerRules(rules){
 for(const rule of rules){
  if(rule.style){
   for(const prop of ['background-image','background']){
    const bg=rule.style.getPropertyValue(prop);
    if(bg&&!bg.includes('--tg-cross95')&&/cross\.gif(?:[?#"')]|$)/i.test(bg)){
     const replaced=bg.replace(/url\(\s*(?:"[^"]*cross\.gif[^"]*"|'[^']*cross\.gif[^']*'|[^)]*cross\.gif[^)]*)\s*\)/gi,m=>`var(--tg-cross95, ${m})`);
     if(replaced!==bg)rule.style.setProperty(prop,replaced,rule.style.getPropertyPriority(prop));
    }
   }
   const v=rule.style.getPropertyValue('cursor');
   if(v&&!v.includes('--tg-native-pointer91')&&(tgPointerNative.test(v)||tgPointerFile.test(v))){
    rule.style.setProperty('cursor',`var(--tg-native-pointer91, ${v})`,rule.style.getPropertyPriority('cursor'));
   }
  }
  try{if(rule.cssRules)tgPatchPointerRules(rule.cssRules);else if(rule.styleSheet)tgPatchPointerRules(rule.styleSheet.cssRules);}catch(_){}
 }
}
function tgPatchPointerSheet(sheet,force=false){
 if(!sheet||sheet.ownerNode===style)return;
 try{const rules=sheet.cssRules;if(!force&&tgPointerSheets.get(sheet)===rules.length)return;tgPatchPointerRules(rules);tgPointerSheets.set(sheet,rules.length);}catch(_){}
}
function tgPatchPointerAll(){for(const sheet of document.styleSheets)tgPatchPointerSheet(sheet,true);}
// Only stylesheet loading/updates trigger a scan, never pointer movement.
document.addEventListener('load',ev=>{if(ev.target instanceof HTMLLinkElement&&ev.target.relList.contains('stylesheet'))tgPatchPointerSheet(ev.target.sheet,true);},true);
const tgPointerObserver=new MutationObserver(records=>{
 for(const r of records){
  const t=r.target.nodeType===1?r.target:r.target.parentElement;
  if(t?.matches('style')&&t!==style)tgPatchPointerSheet(t.sheet,true);
  for(const n of r.addedNodes)if(n instanceof Element){
   if(n.matches('style,link[rel~=stylesheet]'))tgPatchPointerSheet(n.sheet,true);
   for(const e of n.querySelectorAll('style,link[rel~=stylesheet]'))tgPatchPointerSheet(e.sheet,true);
  }
 }
});
if(document.head)tgPointerObserver.observe(document.head,{subtree:true,childList:true,characterData:true});
tgPatchPointerAll();
// Catch late-loaded CSS once, without recurring scans.
window.addEventListener('load',tgPatchPointerAll,{once:true});
function detect(){const found=!!document.querySelector('.bottom-panel-of-bottom-positioner, .game-window-positioner .inventory_wrapper, .interface-element-equipment');if(found!==active){active=found;apply();if(!active)document.getElementById('tg-v125-panel')?.remove();}}
(document.head||root).append(style);detect();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();markCleanFooterWindows();syncLootFilter();}let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;setTimeout(()=>{queued=false;detect();if(active && cfg.enabled){fixClanStage();fixClanHeaders();fixTreasuryLabels();fixSettingsMenu();fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();markCleanFooterWindows();}},160);}});observer.observe(root,{childList:true,subtree:true});
window.addEventListener("resize",()=>{if(active&&cfg.enabled){fixSearchFields();fixWidgetWindows();fixSpecialWidgets();fixLootWindows();fixHudBackdrop();markCleanFooterWindows();syncLootFilter();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGalaxy,{once:true});else initGalaxy();
})();
