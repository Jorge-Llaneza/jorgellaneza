/* ===== final polish: layout, accessibility, consistency ===== */
(function(){
const st=document.createElement('style');st.id='polish';st.textContent=`
body{padding-bottom:70px;-webkit-text-size-adjust:100%}
#M svg{max-width:620px;height:auto;display:block;margin:6px auto}
select,input,textarea{max-width:100%;box-sizing:border-box}
button{transition:background .15s,border-color .15s,transform .06s}
button:hover{border-color:var(--ac)}button:active{transform:scale(.97)}
button:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid color-mix(in srgb,var(--ac) 45%,transparent);outline-offset:2px}
summary{cursor:pointer}
/* "How to solve this" box: same look as other cards, cleaner steps */
details.how{background:var(--cd);border:1px solid var(--bd);border-left:4px solid var(--ac);border-radius:12px;padding:10px 14px;margin:8px 0}
details.how>summary{list-style:none;display:block;position:relative;padding-right:22px}
details.how>summary::-webkit-details-marker{display:none}
details.how>summary:after{content:"▾";position:absolute;right:2px;top:0;color:var(--mu)}
details.how:not([open])>summary:after{content:"▸"}
.hsteps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}
.hs{display:flex;gap:7px;align-items:flex-start;flex:none;padding:7px 9px}
.hs i{float:none;flex:none;margin:0}
.hs .ico{display:inline;margin:0 4px 0 0;opacity:1;font-size:13px}
.hs>.sp{flex:1;min-width:0}
.hex{background:color-mix(in srgb,var(--ac) 5%,transparent)}
.hbtn{font-size:13px;padding:5px 12px}
/* the app's theme CSS leaks the "dopamine" gradient onto every details.card (comma-list bug): restore normal cards */
html:not([data-xt="dopamine"]) details.card{animation:none!important;border:1px solid var(--bd)!important;background:var(--cd)!important;background-size:auto!important}
html:not([data-xt="dopamine"]) details.how{border-left:4px solid var(--ac)!important}
/* solutions */
.card.sol{border-left:4px solid var(--ok)}
.solb{background:var(--ok)!important}
/* compact navigation on small screens */
@media(max-width:600px){#n1 button,#n2 button,#n3 button,#n4 button{padding:5px 9px;font-size:13px}.row{gap:5px}#mpback{opacity:.75}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media print{#mpback,#n1,#n2,#n3{display:none}}`;
document.head.appendChild(st);
})();
