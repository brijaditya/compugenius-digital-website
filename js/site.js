/* Compugenius Digital: menu, quote list, service search, industry tabs and the contact form. */
/* Google Analytics (GA4, property "Compugenius Digital"). Runs only on the live website.
   cgt(name, details) counts an action. Never pass a name, email, phone number or message to it.
   Visitors in Europe, the UK and Switzerland are counted without cookies. */
window.dataLayer=window.dataLayer||[];
window.cgt=function(n,p){try{if(window.gtag)window.gtag("event",n,p||{})}catch(e){}};
(function(){if(!/^(www\.)?compugeniusdigital\.com$/.test(location.hostname))return;const G="G-JCM4EJQ092";
window.gtag=function(){window.dataLayer.push(arguments)};
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"granted"});
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",region:["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"]});
gtag("js",new Date());gtag("config",G);
const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+G;document.head.appendChild(s);
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;const h=a.getAttribute("href");
  if(/^mailto:/.test(h))cgt("email_click");else if(/^book\.html/.test(h))cgt("book_call_click",{button:a.textContent.trim().slice(0,60)});
  else if(/^pay\.html/.test(h))cgt("buy_now_click",{package_link:h.slice(0,60)})})})();
(function(){
const $=id=>document.getElementById(id);
const SV=window.CG_SERVICES||{};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
document.querySelectorAll(".yr").forEach(e=>e.textContent=new Date().getFullYear());

/* menu */
if($("menu"))$("menu").addEventListener("click",()=>{const o=$("links").classList.toggle("open");$("menu").setAttribute("aria-expanded",o)});

/* quote list, kept in this browser only */
let quote=[],pkgs=[],tz={};
try{quote=JSON.parse(localStorage.getItem("cg-quote")||"[]").filter(id=>SV[id]);pkgs=JSON.parse(localStorage.getItem("cg-pkgs")||"[]");tz=JSON.parse(localStorage.getItem("cg-tier")||"{}")||{}}catch(e){}
const save=()=>{try{localStorage.setItem("cg-quote",JSON.stringify(quote));localStorage.setItem("cg-pkgs",JSON.stringify(pkgs));localStorage.setItem("cg-tier",JSON.stringify(tz))}catch(e){}};
/* package size (Small, Medium, Large) chosen for each service, with its price */
const TR=window.CG_TIERS||{},SZ=["Small","Medium","Large"];
const NM=id=>{const t=TR[id],k=tz[id];return SV[id]+(t&&t[k]?` (${SZ[k]}, $${t[k]} ${t[3]})`:"")};
const setTab=(pz,k)=>{pz.querySelectorAll(".pzt button").forEach((b,i)=>{b.setAttribute("aria-selected",i===k);b.tabIndex=i===k?0:-1});pz.querySelectorAll(".pzp").forEach((p,i)=>{p.hidden=i!==k})};
const tabOf=pz=>Math.max(0,[...pz.querySelectorAll(".pzt button")].findIndex(b=>b.getAttribute("aria-selected")==="true"));
/* packages side by side: each open service shows Small, Medium and Large as three cards, each with its own Add button.
   The Small card also lists the free checks (window.CG_FREE in data.js). */
const FREE=window.CG_FREE||[],MORE=window.CG_MORE||{},ALWAYS=window.CG_ALWAYS||[];
const PTICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
document.querySelectorAll(".pz").forEach(pz=>{const id=pz.dataset.id,ps=[...pz.querySelectorAll(".pzp")];if(ps.length!==3)return;
  const g=document.createElement("div");g.className="pzg";pz.insertBefore(g,ps[0]);
  ps.forEach((p,k)=>{p.hidden=false;p.setAttribute("role","group");if(k===1)p.classList.add("rec");
    p.insertAdjacentHTML("afterbegin",(k===1?'<span class="pztag">Recommended</span>':"")+`<h5 class="pzh pzh${k}">${SZ[k]}</h5>`);
    const pr=p.querySelector(".pzc");if(pr)pr.insertAdjacentHTML("afterend",'<p class="pzl">What you get:</p>');
    const li=x=>`<li>${PTICK}<span>${esc(x)}</span></li>`,mo=(MORE[id]||[]).concat(ALWAYS);
    if(mo.length)p.insertAdjacentHTML("beforeend",`<p class="pzl">Also included:</p><ul>${mo.map(li).join("")}</ul>`);
    if(FREE.length)p.insertAdjacentHTML("beforeend",`<p class="pzl pzfl"><span>Free</span> with this package:</p><ul class="pzfree">${FREE.map(li).join("")}</ul>`);
    p.insertAdjacentHTML("beforeend",`<div class="pzb"><a class="btn buy" href="pay.html?s=${id}&k=${k}">Buy now</a><button class="add" type="button" data-id="${id}" data-k="${k}" aria-pressed="false">+ Add ${SZ[k]} to my list</button></div>`);
    g.appendChild(p)});
  pz.querySelectorAll(":scope>.add,:scope>.pzt").forEach(e=>e.remove())});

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
  p.classList.toggle("off",!added);if(added)cgt("add_to_list");$("peek-i").innerHTML=added?TICK:MINUS;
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
    $("dr-b").innerHTML=n?(pkgs.length?`<h3>Packages</h3><ul>${pkgs.map(p=>`<li><span>${esc(p)}</span><button type="button" data-rmp="${esc(p)}" aria-label="Remove ${esc(p)}">&times;</button></li>`).join("")}</ul>`:"")+(quote.length?`<h3>Services</h3><ol>${quote.map(id=>`<li><span>${esc(NM(id))}</span><button type="button" data-rm="${id}" aria-label="Remove ${esc(NM(id))}">&times;</button></li>`).join("")}</ol>`:""):`<div class="none"><b>Your list is empty.</b><p>Open any service and press "Add" under Small, Medium or Large. It will show here.</p><a class="btn" href="services.html">See all services</a></div>`}
  if($("qbtn")){const n=quote.length+pkgs.length;$("qbtn").textContent=n?`My list (${n})`:"Book a free call";$("qbtn").href="book.html"}
  document.querySelectorAll(".add").forEach(b=>{const id=+b.dataset.id,k=b.dataset.k,on=quote.includes(id)&&(k==null||(tz[id]||0)===+k);b.setAttribute("aria-pressed",on);
    if(k!=null){const c=b.closest(".pzp");if(c)c.classList.toggle("on",on)}
    b.textContent=k!=null?(on?`${SZ[k]} added to my list`:`+ Add ${SZ[k]} to my list`):(on?"Added to my list":"+ Add to my list")});
  document.querySelectorAll(".tier .btn[data-lbl]").forEach(b=>{const on=pkgs.includes(b.dataset.lbl);b.classList.toggle("done",on);b.textContent=on?`${b.dataset.name} added to my list`:`Add ${b.dataset.name} to my list`});
  if($("qlist"))$("qlist").innerHTML=(pkgs.length?`<p style="margin-top:8px;color:#0b1433">Packages: ${pkgs.map(esc).join(", ")}</p>`:"")+(quote.length?`<ol>${quote.map(id=>`<li>${esc(NM(id))}<button type="button" class="lnk" data-rm="${id}" aria-label="Remove ${esc(NM(id))}">remove</button></li>`).join("")}</ol><button type="button" class="lnk" id="clr" style="margin:8px 0 0">clear all</button>`:"");
  if($("qempty")){$("qempty").hidden=!!(pkgs.length||quote.length)}else if($("qlist"))$("qlist").parentNode.hidden=!(pkgs.length||quote.length);
};
document.addEventListener("click",e=>{
  const a=e.target.closest(".add");
  if(a){const id=+a.dataset.id,k=a.dataset.k,had=quote.includes(id),same=had&&(k==null||(tz[id]||0)===+k),nm=same?NM(id):null;
    if(same){quote=quote.filter(x=>x!==id);delete tz[id]}else{if(!had)quote=[...quote,id];if(k!=null)tz[id]=+k}
    save();paint();peek(nm||NM(id),!same);return}
  const tb=e.target.closest(".pzt button");
  if(tb){const pz=tb.closest(".pz"),id=+pz.dataset.id,k=[...tb.parentNode.children].indexOf(tb);setTab(pz,k);if(quote.includes(id)){tz[id]=k;save()}paint();return}
  const t=e.target.closest(".tier .btn[data-lbl]");
  if(t){if(!pkgs.includes(t.dataset.lbl))pkgs.push(t.dataset.lbl);t.dataset.ids.split(",").forEach(s=>{if(SV[+s]&&!quote.includes(+s))quote.push(+s)});save();paint();peek(t.dataset.lbl,true,"Package added to your list");return}
  const rm=e.target.closest("[data-rm]");
  const inList=!onBook&&$("drawer").classList.contains("open");
  if(rm){quote=quote.filter(x=>x!==+rm.dataset.rm);delete tz[rm.dataset.rm];save();paint();if(inList)$("dr-x").focus();return}
  const rp=e.target.closest("[data-rmp]");
  if(rp){pkgs=pkgs.filter(x=>x!==rp.dataset.rmp);save();paint();if(inList)$("dr-x").focus();return}
  if(e.target.id==="clr"||e.target.closest("[data-clr]")){quote=[];pkgs=[];tz={};save();paint();if(inList)$("dr-x").focus();return}
  if(onBook)return;
  if(e.target.closest("#peek-x")){hidePeek();return}
  if(e.target.closest("#peek-v,#fab")){openList();return}
  if(e.target.closest("#dr-x,#shade")){closeList();return}
  if(e.target.closest("#qbtn")&&quote.length+pkgs.length){e.preventDefault();openList()}
});

/* package size tabs: arrow keys, and show the size already in the list */
document.addEventListener("keydown",e=>{const b=e.target.closest&&e.target.closest(".pzt button");if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;
  const l=[...b.parentNode.children],k=(l.indexOf(b)+(e.key==="ArrowRight"?1:l.length-1))%l.length;l[k].click();l[k].focus()});
document.querySelectorAll(".pz").forEach(pz=>{const id=+pz.dataset.id;if(quote.includes(id)&&tz[id]>0)setTab(pz,tz[id])});

/* services page: one service area at a time (drop-down or contents), search across all, jump to one service */
const openSv=()=>{const h=location.hash.slice(1);if(!/^s\d+$/.test(h))return;const el=$(h);if(!el)return;if("open" in el)el.open=true;el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1800)};
if($("q")){
  const subs=[...document.querySelectorAll("#catalog .sub")],osecs=[...document.querySelectorAll("#catalog .osec")],links=[...document.querySelectorAll("#toc a")],sel=$("gsel");
  let cur=subs[0].id;
  const show=()=>{const q=$("q").value.trim().toLowerCase();let n=0;
    document.querySelectorAll("#catalog .sv").forEach(s=>{const ok=!q||s.dataset.t.includes(q);s.hidden=!ok;if(ok)n++});
    subs.forEach(g=>{g.hidden=q?!g.querySelector(".sv:not([hidden])"):g.id!==cur});
    osecs.forEach(o=>{o.hidden=!o.querySelector(".sub:not([hidden])")});
    $("empty").hidden=n>0;links.forEach(a=>a.classList.toggle("cur",!q&&a.getAttribute("href")==="#"+cur));if(sel)sel.value=cur};
  const pick=(g,go)=>{if(!$(g))return;cur=g;$("q").value="";show();if(go)$(g).scrollIntoView({block:"start"})};
  const first=o=>{const x=$(o)&&$(o).querySelector(".sub");return x?x.id:""};
  $("q").addEventListener("input",show);
  if(sel)sel.addEventListener("change",()=>{pick(sel.value,true);history.replaceState(null,"","#"+sel.value)});
  if(matchMedia("(max-width:960px)").matches)$("tocd").open=false;
  $("toc").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const h=a.getAttribute("href").slice(1),g=/^o/.test(h)?first(h):h;pick(g,true);history.replaceState(null,"","#"+g);
    if(matchMedia("(max-width:960px)").matches)$("tocd").open=false});
  const fromHash=()=>{const h=location.hash.slice(1);
    if(/^g\d+$/.test(h))pick(h,true);else if(/^o\d$/.test(h))pick(first(h),true);
    else if(/^s\d+$/.test(h)&&$(h)){pick($(h).closest(".sub").id,false);openSv()}else show()};
  window.addEventListener("hashchange",fromHash);fromHash();
}else{window.addEventListener("hashchange",openSv);setTimeout(openSv,60)}

/* services menu: opens on hover on a computer, on tap on phones and touch screens */
if($("mgb")){const b=$("mgb"),p=$("mgp"),set=o=>{p.classList.toggle("open",o);b.setAttribute("aria-expanded",o)};
  b.addEventListener("click",e=>{if(!matchMedia("(hover:none),(max-width:820px)").matches)return;e.preventDefault();set(!p.classList.contains("open"))});
  document.addEventListener("click",e=>{if(!e.target.closest(".mg"))set(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&p.contains(document.activeElement)||e.key==="Escape"&&document.activeElement===b){set(false);document.activeElement.blur()}});
  const mg=b.parentNode;mg.addEventListener("mouseenter",()=>b.setAttribute("aria-expanded",true));mg.addEventListener("mouseleave",()=>b.setAttribute("aria-expanded",p.classList.contains("open")))}

/* packages page: industry tabs */
const tabs=[...document.querySelectorAll(".sec")];
if(tabs.length){
  const pick=i=>{tabs.forEach((t,k)=>{t.setAttribute("aria-selected",k===i);t.tabIndex=k===i?0:-1;$("pk"+k).hidden=k!==i})};
  const fromHash=()=>{const m=location.hash.match(/^#p(\d+)$/);pick(m&&tabs[+m[1]]?+m[1]:0)};
  tabs.forEach((t,i)=>{t.addEventListener("click",()=>{pick(i);history.replaceState(null,"","#p"+i)});
    t.addEventListener("keydown",e=>{if(!/^Arrow(Left|Right)$/.test(e.key))return;const k=(i+(e.key==="ArrowRight"?1:tabs.length-1))%tabs.length;pick(k);tabs[k].focus()})});
  window.addEventListener("hashchange",fromHash);fromHash();
}

/* sample website designs: scrolling filter buttons, "show all", and a pop-up that shows the full design (computer or phone width) */
(function(){
const boxes=document.querySelectorAll(".dgw");if(!boxes.length)return;
boxes.forEach(w=>{const f=w.querySelector(".dgf"),cards=[...w.querySelectorAll(".dg")],more=w.querySelector(".dgmore"),mx=+w.dataset.max||99,arr=[...w.querySelectorAll(".dga")];
  let cat="",all=false;
  const show=()=>{let n=0;cards.forEach(c=>{const ok=!cat||c.dataset.c===cat;n+=ok;c.hidden=!ok||(!cat&&!all&&n>mx)});more.hidden=!!cat||all||cards.length<=mx};
  const arrows=()=>{const over=f.scrollWidth>f.clientWidth+4;arr[0].hidden=!over||f.scrollLeft<4;arr[1].hidden=!over||f.scrollLeft+f.clientWidth>f.scrollWidth-4};
  f.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cat=b.dataset.c;f.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));show();b.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})});
  more.addEventListener("click",()=>{all=true;show()});
  arr.forEach(a=>a.addEventListener("click",()=>f.scrollBy({left:+a.dataset.dir*Math.max(220,f.clientWidth*.6),behavior:"smooth"})));
  f.addEventListener("scroll",arrows,{passive:true});window.addEventListener("resize",arrows);show();arrows();setTimeout(arrows,600)});
let m=null,last=null;
const close=()=>{if(!m||m.hidden)return;m.hidden=true;m.querySelector("iframe").src="about:blank";document.documentElement.style.overflow="";if(last)last.focus()};
const view=ph=>{m.classList.toggle("ph",ph);m.querySelectorAll(".dgm-v button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.v==="m")===ph))};
const open=a=>{if(!m){m=document.createElement("div");m.className="dgm";m.hidden=true;
    m.innerHTML='<div class="dgm-c" role="dialog" aria-modal="true"><button type="button" class="dgm-x" aria-label="Close the design">&times;</button><div class="dgm-f"><iframe title="Sample website design"></iframe></div><div class="dgm-b"><div class="dgm-i"><em></em><b></b><span></span></div><div class="dgm-a"><div class="dgm-v" role="group" aria-label="Screen size"><button type="button" data-v="d">Computer</button><button type="button" data-v="m">Phone</button></div><a class="dgm-o" target="_blank" rel="noopener">Open in a new tab</a><a class="btn dgm-w">I want a website like this</a></div></div></div>';
    document.body.appendChild(m);
    m.addEventListener("click",e=>{const v=e.target.closest(".dgm-v button");if(v){view(v.dataset.v==="m");return}if(e.target===m||e.target.closest(".dgm-x,.dgm-w"))close()})}
  last=a;m.querySelector(".dgm-i em").textContent=a.dataset.c;m.querySelector(".dgm-i b").textContent=a.dataset.name;m.querySelector(".dgm-i span").textContent=a.dataset.d+" Sample design: the business is made up.";
  m.querySelector(".dgm-c").setAttribute("aria-label",a.dataset.name+" sample website design");
  m.querySelector(".dgm-w").href="services.html#s"+a.dataset.svc;m.querySelector(".dgm-o").href=a.href;
  view(false);m.querySelector("iframe").src=a.getAttribute("href");m.hidden=false;document.documentElement.style.overflow="hidden";m.querySelector(".dgm-x").focus()};
document.addEventListener("click",e=>{const a=e.target.closest("a.dg");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open(a)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
})();

/* contact form: sends the request to our inbox. If that fails, it offers the email app instead. */
if($("form")){let text="",busy=false;
  $("form").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=id=>$(id).value.trim();
    $("ok").classList.remove("show");$("out").classList.remove("show");
    if(!v("f-name")||!/^\S+@\S+\.\S+$/.test(v("f-email"))){$("ferr").textContent="Please add your name and a valid email address.";return}
    $("ferr").textContent="";
    text=[`Name: ${v("f-name")}`,`Email: ${v("f-email")}`,v("f-phone")&&`Phone or WhatsApp: ${v("f-phone")}`,v("f-biz")&&`Business: ${v("f-biz")}`,v("f-area")&&`Needs most: ${v("f-area")}`,pkgs.length&&`Packages: ${pkgs.join(", ")}`,quote.length&&`Services:\n${quote.map(id=>"- "+NM(id)).join("\n")}`,v("f-msg")&&`Details:\n${v("f-msg")}`].filter(Boolean).join("\n");
    $("mail").href=`mailto:info@compugeniusdigital.com?subject=${encodeURIComponent("Quote request from "+v("f-name"))}&body=${encodeURIComponent(text)}`;
    const d=new FormData();d.append("name",v("f-name"));d.append("email",v("f-email"));d.append("text",text);d.append("website",$("f-web").value);
    busy=true;$("send").disabled=true;$("send").textContent="Sending...";let ok=false;
    try{const r=await fetch("send.php",{method:"POST",body:d});ok=r.ok&&(await r.json()).ok===true}catch(x){}
    busy=false;$("send").disabled=false;$("send").textContent="Send my request";
    if(ok){cgt("generate_lead",{lead_type:"request form"});$("form").reset();$("ok").classList.add("show")}else $("out").classList.add("show")});
  $("copy").addEventListener("click",async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent="Copied"}catch(x){e.target.textContent="Copy did not work. Please use the email button."}});
}
/* short message form in the closing box of every page. It uses the same send.php as before. */
document.querySelectorAll(".cform").forEach(f=>{const el=f.elements,err=f.querySelector(".ferr"),ok=f.querySelector(".cf-ok"),b=f.querySelector(".btn");let busy=false;
  f.addEventListener("submit",async e=>{e.preventDefault();if(busy)return;ok.hidden=true;err.textContent="";
    const name=el.name.value.trim(),email=el.email.value.trim(),msg=el.text.value.trim();
    const stop=(t,x)=>{err.textContent=t;x.focus()};
    if(!name)return stop("Please write your name.",el.name);
    if(!/^\S+@\S+\.\S+$/.test(email))return stop("Please write a valid email address.",el.email);
    if(!msg)return stop("Please tell us how we can help.",el.text);
    const text=`Name: ${name}\nEmail: ${email}\nPage: ${location.pathname}\n\nHow can we help?\n${msg}`;
    const d=new FormData();d.append("name",name);d.append("email",email);d.append("text",text);d.append("website",el.website.value);
    busy=true;b.disabled=true;b.textContent="Sending...";let sent=false;
    try{const r=await fetch("/send.php",{method:"POST",body:d});sent=r.ok&&(await r.json()).ok===true}catch(x){}
    busy=false;b.disabled=false;b.textContent="Send message";
    if(sent){cgt("generate_lead",{lead_type:"message"});f.reset();ok.textContent="Thank you. Your message has been sent. We will reply by email.";ok.hidden=false}
    else err.innerHTML=`Sorry, your message was not sent. Please <a href="mailto:info@compugeniusdigital.com?subject=${encodeURIComponent("Message from "+name)}&amp;body=${encodeURIComponent(text).replace(/'/g,"%27")}">send it by email</a> instead.`})});
window.CG_LIST={text:()=>[pkgs.length&&`Packages: ${pkgs.join(", ")}`,quote.length&&quote.map(id=>"- "+NM(id)).join("\n")].filter(Boolean).join("\n"),clear:()=>{quote=[];pkgs=[];tz={};save();paint()}};
paint();
})();
// Service videos: show a picture first, load YouTube only when the visitor presses play
document.querySelectorAll(".ytf").forEach(box=>{const b=box.querySelector(".play");if(!b)return;
  b.addEventListener("click",e=>{e.preventDefault();const f=document.createElement("iframe");
    f.src="https://www.youtube-nocookie.com/embed/"+box.dataset.yt+"?autoplay=1&rel=0&playsinline=1";
    f.title=box.dataset.title||"Video";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;
    box.replaceChildren(f)},{once:true})});

// Live chat box (tawk.to). Loads after the page is ready, so it does not slow the page.
// On phones it sits at the bottom left, because the "My list" button is at the bottom right.
window.Tawk_API=window.Tawk_API||{};window.Tawk_LoadStart=new Date();
Tawk_API.customStyle={visibility:{desktop:{position:"br",xOffset:20,yOffset:20},mobile:{position:"bl",xOffset:12,yOffset:12}}};
(function(){const go=()=>{const s=document.createElement("script");s.async=true;s.src="https://embed.tawk.to/6b21539ba176bc43c45d2074/1k9t2t71f";s.charset="UTF-8";s.setAttribute("crossorigin","*");document.body.appendChild(s)};
  const later=()=>setTimeout(go,1500);if(document.readyState==="complete")later();else window.addEventListener("load",later)})();
// Card above the chat icon: "Can we help you?" with "Chat now" and "No thanks".
// "Chat now" opens the chat. "No thanks" closes the card for the rest of the visit. Hidden while the chat box is open.
(function(){const K="cgChatNo";let no=false;try{no=sessionStorage.getItem(K)==="1"}catch(e){}
  const n=document.createElement("div");n.className="chatnote";n.hidden=true;n.setAttribute("role","complementary");n.setAttribute("aria-label","Chat with us");
  if(/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent))n.classList.add("m");
  n.innerHTML='<p class="cn-h">Can we help you?</p><p class="cn-t">Our team is here to answer your questions.</p><button type="button" class="cn-y">Chat now</button><button type="button" class="cn-n">No thanks</button>';
  const show=()=>{if(!no)n.hidden=false},hide=()=>{n.hidden=true};
  n.querySelector(".cn-y").addEventListener("click",()=>{if(window.Tawk_API&&Tawk_API.maximize)Tawk_API.maximize()});
  n.querySelector(".cn-n").addEventListener("click",()=>{no=true;hide();try{sessionStorage.setItem(K,"1")}catch(e){}});
  const add=()=>document.body.appendChild(n);if(document.body)add();else document.addEventListener("DOMContentLoaded",add);
  Tawk_API.onLoad=()=>{if(!(Tawk_API.isChatMaximized&&Tawk_API.isChatMaximized())&&!(Tawk_API.isChatHidden&&Tawk_API.isChatHidden()))show()};
  Tawk_API.onChatStarted=()=>cgt("chat_started");Tawk_API.onChatMaximized=hide;Tawk_API.onChatMinimized=show;Tawk_API.onChatHidden=hide})();

/* 19 Dec 2026: fade sections in as they scroll into view. Anything already on screen, and everything if the browser is old or the visitor asks for less motion, stays visible. */
(function(){try{
  if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  var vh=window.innerHeight||800,els=[];
  document.querySelectorAll("main section .wrap>h2,main section .wrap>.lede,main section .center,main .why>div,main .way,main .fr,main .step,main .pc,main .tz,main .svl>.sv,main .faq>details,main .vid .ytf").forEach(function(el){
    if(el.closest(".rv"))return;var r=el.getBoundingClientRect();if(r.top<vh*0.92)return;
    var sib=el.parentNode?Array.prototype.indexOf.call(el.parentNode.children,el):0;
    el.style.setProperty("--rd",(Math.min(sib,5)*70)+"ms");el.classList.add("rv");els.push(el)});
  if(!els.length)return;
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px",threshold:0.05});
  els.forEach(function(el){io.observe(el)});
  /* safety: never leave anything hidden */
  window.addEventListener("load",function(){setTimeout(function(){els.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<(window.innerHeight||800))el.classList.add("in")})},1200)});
}catch(e){document.querySelectorAll(".rv").forEach(function(el){el.classList.add("in")})}})();
