// ==UserScript==
// @name         Teriash Themes - Galaxy 2.0
// @namespace    teriash.themes
// @version      1.0.1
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
let cfg = {...defaults, ...GM_getValue('galaxy-v101', GM_getValue('galaxy-v07', GM_getValue('galaxy-v04', {})))};
const sections = {inventory:'Ekwipunek',tips:'Podpowiedzi',chat:'Czat',hud:'Dolny HUD',map:'Minimapa',cursor:'Kursor PNG',glow:'Poswiata'};
let active = false;
const style = document.createElement('style'); style.id='tg-v101-style';
style.textContent=CSS+'\nhtml.tg-v2{'+Object.entries(ASSETS).map(([k,v])=>`--tg-${k}:url("${v}");`).join('')+'}';
function apply(){root.classList.toggle('tg-v2',active && cfg.enabled); for(const k of Object.keys(sections))root.classList.toggle('tg-'+k,active && cfg.enabled && !!cfg[k]);root.classList.toggle('tg-no-glow',!cfg.glow); root.style.setProperty('--tg-accent',/^#[0-9a-f]{6}$/i.test(cfg.accent)?cfg.accent:defaults.accent);}
function save(){GM_setValue('galaxy-v101',cfg);apply();}
function panel(){if(!active)return;const old=document.getElementById('tg-v101-panel');if(old){old.remove();return;}const p=document.createElement('section');p.id='tg-v101-panel';p.style.cssText='position:fixed;top:80px;left:25px;z-index:2147483640;width:260px;max-width:90vw;max-height:80vh;overflow:auto;box-sizing:border-box;padding:16px;background:#111a2e;color:#e2eaff;border:1px solid #7187bc;border-radius:8px;font:13px Arial,sans-serif;box-shadow:0 10px 35px #0009';
const title=document.createElement('strong');title.textContent='TA | Galaxy 2.0';p.append(title);
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='margin:5px;padding:5px 8px;background:#26375a;color:#e2eaff;border:1px solid #7187bc;border-radius:4px;cursor:pointer';b.addEventListener('click',fn);p.append(b);}
button('Zamknij',()=>p.remove());
for(const [k,name] of Object.entries({enabled:'Motyw aktywny',...sections})){const l=document.createElement('label');l.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:10px 0';l.textContent=name;const i=document.createElement('input');i.type='checkbox';i.checked=!!cfg[k];i.addEventListener('change',()=>{cfg[k]=i.checked;save();});l.append(i);p.append(l);}
const l=document.createElement('label');l.textContent='Kolor akcentu ';const c=document.createElement('input');c.type='color';c.value=cfg.accent;c.addEventListener('input',()=>{cfg.accent=c.value;save();});l.append(c);p.append(l);button('Reset',()=>{cfg={...defaults};save();p.remove();panel();});document.body.append(p);}
GM_registerMenuCommand('Galaxy — ustawienia',panel);
GM_registerMenuCommand('Galaxy — wlacz / wylacz',()=>{cfg.enabled=!cfg.enabled;save();});
// CSS is applied only once actual NI is detected. Observe late game initialization.
function detect(){const found=!!document.querySelector('.bottom-panel-of-bottom-positioner, .game-window-positioner .inventory_wrapper, .interface-element-equipment');if(found!==active){active=found;apply();if(!active)document.getElementById('tg-v101-panel')?.remove();}}
(document.head||root).append(style);detect();let queued=false;const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;detect();});}});observer.observe(root,{childList:true,subtree:true});
})();
