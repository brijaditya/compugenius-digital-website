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
const paint=()=>{
  if($("qbtn")){const n=quote.length+pkgs.length;$("qbtn").textContent=n?`My list (${n}): book a call`:"Book a free call";$("qbtn").href="book.html"}
  document.querySelectorAll(".add").forEach(b=>{const on=quote.includes(+b.dataset.id);b.setAttribute("aria-pressed",on);b.textContent=on?"Added":"+ Quote"});
  document.querySelectorAll(".tier .btn[data-lbl]").forEach(b=>{const on=pkgs.includes(b.dataset.lbl);b.classList.toggle("done",on);b.textContent=on?`${b.dataset.name} added to quote`:`Add ${b.dataset.name} to my quote`});
  if($("qlist"))$("qlist").innerHTML=(pkgs.length?`<p style="margin-top:8px;color:#e6eaff">Packages: ${pkgs.map(esc).join(", ")}</p>`:"")+(quote.length?`<ol>${quote.map(id=>`<li>${esc(SV[id])}<button type="button" class="lnk" data-rm="${id}" aria-label="Remove ${esc(SV[id])}">remove</button></li>`).join("")}</ol><button type="button" class="lnk" id="clr" style="margin:8px 0 0">clear all</button>`:"");
  if($("qempty")){$("qempty").hidden=!!(pkgs.length||quote.length)}else if($("qlist"))$("qlist").parentNode.hidden=!(pkgs.length||quote.length);
};
document.addEventListener("click",e=>{
  const a=e.target.closest(".add");
  if(a){const id=+a.dataset.id;quote=quote.includes(id)?quote.filter(x=>x!==id):[...quote,id];save();paint();return}
  const t=e.target.closest(".tier .btn[data-lbl]");
  if(t){if(!pkgs.includes(t.dataset.lbl))pkgs.push(t.dataset.lbl);t.dataset.ids.split(",").forEach(s=>{if(SV[+s]&&!quote.includes(+s))quote.push(+s)});save();paint();return}
  const rm=e.target.closest("[data-rm]");
  if(rm){quote=quote.filter(x=>x!==+rm.dataset.rm);save();paint();return}
  if(e.target.id==="clr"){quote=[];pkgs=[];save();paint()}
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
