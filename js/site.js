/* Compugenius Digital: menu, quote list, service search, industry tabs and the contact form. */
(function(){
const $=id=>document.getElementById(id);
const SV=window.CG_SERVICES||{};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
document.querySelectorAll(".yr").forEach(e=>e.textContent=new Date().getFullYear());

/* menu */
if($("menu"))$("menu").addEventListener("click",()=>{const o=$("links").classList.toggle("open");$("menu").setAttribute("aria-expanded",o)});

/* quote list, kept in this browser only */
let quote=[],pkgs=[];
try{quote=JSON.parse(localStorage.getItem("cg-quote")||"[]").filter(id=>SV[id]);pkgs=JSON.parse(localStorage.getItem("cg-pkgs")||"[]")}catch(e){}
const save=()=>{try{localStorage.setItem("cg-quote",JSON.stringify(quote));localStorage.setItem("cg-pkgs",JSON.stringify(pkgs))}catch(e){}};

/* my list: a small card slides in from the right when something is added, and a side panel shows the whole list.
   Not used on the booking page, which already shows the list. */
const onBook=!!$("qbox");let peekT=0,lastFocus=null;
if(!onBook){const box=document.createElement("div");
  box.innerHTML=`<div class="peek" id="peek" role="status" aria-live="polite"><i class="tm" id="peek-tm"></i>
<span class="tick" id="peek-i" aria-hidden="true"></span>
<div class="tx"><b id="peek-t"></b><span id="peek-n"></span></div>
<button type="button" class="cx" id="peek-x" aria-label="Close this message">&times;</button>
<p id="peek-c"></p>
<div class="acts"><button type="button" class="btn ghost" id="peek-v">See my list</button><a class="btn" href="book.html">Book a free call</a></div></div>
<button type="button" class="fab" id="fab" hidden>My list <b id="fab-n"></b></button>
<div class="shade" id="shade"></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-h">
<header><h2 id="dr-h">My list</h2><span id="dr-c"></span><button type="button" class="cx" id="dr-x" aria-label="Close my list">&times;</button></header>
<div class="dbody" id="dr-b"></div>
<footer id="dr-f"><a class="btn" href="book.html">Book a free call</a><p>The call is free. We go through your list with you, then send a written quote.</p><button type="button" class="lnk" data-clr>Clear my list</button></footer></aside>`;
  document.body.append(...box.children)}
const items=n=>`${n} ${n===1?"item":"items"}`;
const TICK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',MINUS='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 12h12"/></svg>';
const hidePeek=()=>{clearTimeout(peekT);if($("peek"))$("peek").classList.remove("on")};
const peek=(name,added,title)=>{if(onBook||$("drawer").classList.contains("open"))return;const p=$("peek"),n=quote.length+pkgs.length;
  p.classList.toggle("off",!added);$("peek-i").innerHTML=added?TICK:MINUS;
  $("peek-t").textContent=title||(added?"Added to your list":"Removed from your list");$("peek-n").textContent=name;
  $("peek-c").textContent=n?`${items(n)} in your list`:"Your list is empty now";
  p.classList.remove("run");void p.offsetWidth;p.classList.add("on","run");
  clearTimeout(peekT);peekT=setTimeout(hidePeek,5000)};
const openList=()=>{if(onBook)return;hidePeek();lastFocus=document.activeElement;$("drawer").classList.add("open");$("shade").classList.add("open");document.documentElement.style.overflow="hidden";$("dr-x").focus()};
const closeList=()=>{if(onBook||!$("drawer").classList.contains("open"))return;$("drawer").classList.remove("open");$("shade").classList.remove("open");document.documentElement.style.overflow="";if(lastFocus&&lastFocus.focus)lastFocus.focus()};
if(!onBook){
  $("peek").addEventListener("mouseenter",()=>{clearTimeout(peekT);$("peek").classList.remove("run")});
  $("peek").addEventListener("mouseleave",()=>{peekT=setTimeout(hidePeek,2000)});
  document.addEventListener("keydown",e=>{const d=$("drawer");
    if(e.key==="Escape"){if(d.classList.contains("open"))closeList();else hidePeek();return}
    if(e.key==="Tab"&&d.classList.contains("open")){const f=[...d.querySelectorAll("a[href],button")].filter(x=>x.offsetParent);if(!f.length)return;
      const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}else if(!d.contains(document.activeElement)){e.preventDefault();a.focus()}}});
}
const paint=()=>{
  if(!onBook){const n=quote.length+pkgs.length;$("fab").hidden=!n;$("fab-n").textContent=n;$("dr-c").textContent=n?items(n):"";$("dr-f").hidden=!n;
    $("dr-b").innerHTML=n?(pkgs.length?`<h3>Packages</h3><ul>${pkgs.map(p=>`<li><span>${esc(p)}</span><button type="button" data-rmp="${esc(p)}" aria-label="Remove ${esc(p)}">&times;</button></li>`).join("")}</ul>`:"")+(quote.length?`<h3>Services</h3><ol>${quote.map(id=>`<li><span>${esc(SV[id])}</span><button type="button" data-rm="${id}" aria-label="Remove ${esc(SV[id])}">&times;</button></li>`).join("")}</ol>`:""):`<div class="none"><b>Your list is empty.</b><p>Press "+ Quote" on any service and it will show here.</p><a class="btn" href="services.html">See all services</a></div>`}
  if($("qbtn")){const n=quote.length+pkgs.length;$("qbtn").textContent=n?`My list (${n})`:"Book a free call";$("qbtn").href="book.html"}
  document.querySelectorAll(".add").forEach(b=>{const on=quote.includes(+b.dataset.id);b.setAttribute("aria-pressed",on);b.textContent=on?"Added":"+ Quote"});
  document.querySelectorAll(".tier .btn[data-lbl]").forEach(b=>{const on=pkgs.includes(b.dataset.lbl);b.classList.toggle("done",on);b.textContent=on?`${b.dataset.name} added to quote`:`Add ${b.dataset.name} to my quote`});
  if($("qlist"))$("qlist").innerHTML=(pkgs.length?`<p style="margin-top:8px;color:#e6eaff">Packages: ${pkgs.map(esc).join(", ")}</p>`:"")+(quote.length?`<ol>${quote.map(id=>`<li>${esc(SV[id])}<button type="button" class="lnk" data-rm="${id}" aria-label="Remove ${esc(SV[id])}">remove</button></li>`).join("")}</ol><button type="button" class="lnk" id="clr" style="margin:8px 0 0">clear all</button>`:"");
  if($("qempty")){$("qempty").hidden=!!(pkgs.length||quote.length)}else if($("qlist"))$("qlist").parentNode.hidden=!(pkgs.length||quote.length);
};
document.addEventListener("click",e=>{
  const a=e.target.closest(".add");
  if(a){const id=+a.dataset.id,on=!quote.includes(id);quote=on?[...quote,id]:quote.filter(x=>x!==id);save();paint();peek(SV[id]||"",on);return}
  const t=e.target.closest(".tier .btn[data-lbl]");
  if(t){if(!pkgs.includes(t.dataset.lbl))pkgs.push(t.dataset.lbl);t.dataset.ids.split(",").forEach(s=>{if(SV[+s]&&!quote.includes(+s))quote.push(+s)});save();paint();peek(t.dataset.lbl,true,"Package added to your list");return}
  const rm=e.target.closest("[data-rm]");
  const inList=!onBook&&$("drawer").classList.contains("open");
  if(rm){quote=quote.filter(x=>x!==+rm.dataset.rm);save();paint();if(inList)$("dr-x").focus();return}
  const rp=e.target.closest("[data-rmp]");
  if(rp){pkgs=pkgs.filter(x=>x!==rp.dataset.rmp);save();paint();if(inList)$("dr-x").focus();return}
  if(e.target.id==="clr"||e.target.closest("[data-clr]")){quote=[];pkgs=[];save();paint();if(inList)$("dr-x").focus();return}
  if(onBook)return;
  if(e.target.closest("#peek-x")){hidePeek();return}
  if(e.target.closest("#peek-v,#fab")){openList();return}
  if(e.target.closest("#dr-x,#shade")){closeList();return}
  if(e.target.closest("#qbtn")&&quote.length+pkgs.length){e.preventDefault();openList()}
});

/* services page: search, contents highlight, jump to one service */
if($("q")){
  $("q").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();let n=0;
    document.querySelectorAll(".sv").forEach(s=>{const ok=!q||s.dataset.t.includes(q);s.hidden=!ok;if(ok)n++});
    document.querySelectorAll(".sub").forEach(g=>{g.hidden=!g.querySelector(".sv:not([hidden])")});
    document.querySelectorAll(".osec").forEach(o=>{o.hidden=!o.querySelector(".sub:not([hidden])")});
    $("empty").hidden=n>0});
  const links=[...document.querySelectorAll("#toc a")];
  if("IntersectionObserver" in window){const spy=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>a.classList.toggle("cur",a.getAttribute("href")==="#"+en.target.id))})},{rootMargin:"-90px 0px -70% 0px"});
    document.querySelectorAll("#catalog .sub,#catalog .osec").forEach(el=>spy.observe(el))}
  if(matchMedia("(max-width:960px)").matches)$("tocd").open=false;
  $("toc").addEventListener("click",()=>{if(matchMedia("(max-width:960px)").matches)$("tocd").open=false});
  const jump=()=>{const h=location.hash.slice(1);if(!/^s\d+$/.test(h))return;const el=$(h);if(!el)return;el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1800)};
  window.addEventListener("hashchange",jump);setTimeout(jump,60);
}

/* packages page: industry tabs */
const tabs=[...document.querySelectorAll(".sec")];
if(tabs.length){
  const pick=i=>{tabs.forEach((t,k)=>{t.setAttribute("aria-selected",k===i);t.tabIndex=k===i?0:-1;$("pk"+k).hidden=k!==i})};
  const fromHash=()=>{const m=location.hash.match(/^#p(\d+)$/);pick(m&&tabs[+m[1]]?+m[1]:0)};
  tabs.forEach((t,i)=>{t.addEventListener("click",()=>{pick(i);history.replaceState(null,"","#p"+i)});
    t.addEventListener("keydown",e=>{if(!/^Arrow(Left|Right)$/.test(e.key))return;const k=(i+(e.key==="ArrowRight"?1:tabs.length-1))%tabs.length;pick(k);tabs[k].focus()})});
  window.addEventListener("hashchange",fromHash);fromHash();
}

/* contact form: sends the request to our inbox. If that fails, it offers the email app instead. */
if($("form")){let text="",busy=false;
  $("form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=id=>$(id).value.trim();
    $("ok").classList.remove("show");$("out").classList.remove("show");
    if(!v("f-name")||!/^\S+@\S+\.\S+$/.test(v("f-email"))){$("ferr").textContent="Please add your name and a valid email address.";return}
    $("ferr").textContent="";
    text=[`Name: ${v("f-name")}`,`Email: ${v("f-email")}`,v("f-phone")&&`Phone or WhatsApp: ${v("f-phone")}`,v("f-biz")&&`Business: ${v("f-biz")}`,v("f-area")&&`Needs most: ${v("f-area")}`,pkgs.length&&`Packages: ${pkgs.join(", ")}`,quote.length&&`Services:\n${quote.map(id=>"- "+SV[id]).join("\n")}`,v("f-msg")&&`Details:\n${v("f-msg")}`].filter(Boolean).join("\n");
    $("mail").href=`mailto:info@compugeniusdigital.com?subject=${encodeURIComponent("Quote request from "+v("f-name"))}&body=${encodeURIComponent(text)}`;
    const d=new FormData();d.append("name",v("f-name"));d.append("email",v("f-email"));d.append("text",text);d.append("website",$("f-web").value);
    busy=true;$("send").disabled=true;$("send").textContent="Sending...";let ok=false;
    try{const r=await fetch("send.php",{method:"POST",body:d});ok=r.ok&&(await r.json()).ok===true}catch(x){}
    busy=false;$("send").disabled=false;$("send").textContent="Send my request";
    if(ok){$("form").reset();$("ok").classList.add("show")}else $("out").classList.add("show")});
  $("copy").addEventListener("click",async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent="Copied"}catch(x){e.target.textContent="Copy did not work. Please use the email button."}});
}
window.CG_LIST={text:()=>[pkgs.length&&`Packages: ${pkgs.join(", ")}`,quote.length&&quote.map(id=>"- "+SV[id]).join("\n")].filter(Boolean).join("\n"),clear:()=>{quote=[];pkgs=[];save();paint()}};
paint();
})();
// Service videos: show a picture first, load YouTube only when the visitor presses play
document.querySelectorAll(".ytf").forEach(box=>{const b=box.querySelector(".play");if(!b)return;
  b.addEventListener("click",e=>{e.preventDefault();const f=document.createElement("iframe");
    f.src="https://www.youtube-nocookie.com/embed/"+box.dataset.yt+"?autoplay=1&rel=0&playsinline=1";
    f.title=box.dataset.title||"Video";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;
    box.replaceChildren(f)},{once:true})});
