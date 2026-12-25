/* Compugenius Digital: booking page. Shows open times in the visitor's own time zone and books one. */
(function(){
const $=id=>document.getElementById(id);
if(!$("bform"))return;
let tz="UTC";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){}
const F=o=>new Intl.DateTimeFormat("en-US",Object.assign({timeZone:tz},o));
const dayKey=t=>{const p={};F({year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(t*1000).forEach(x=>p[x.type]=x.value);return p.year+"-"+p.month+"-"+p.day};
const longDay=t=>F({weekday:"long",month:"long",day:"numeric"}).format(t*1000);
const timeLbl=t=>F({hour:"numeric",minute:"2-digit"}).format(t*1000);
const fullLbl=t=>F({weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(t*1000)+" at "+timeLbl(t);
const tzName=()=>tz.replace(/_/g," ");
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
let slots=[],minutes=30,groups={},keys=[],month="",day="",slot=0,step=1,busy=false;

/* time zone list */
(()=>{let list=[];try{list=Intl.supportedValuesOf("timeZone")}catch(e){}
  if(!list.includes(tz))list.unshift(tz);
  $("tzsel").innerHTML=list.map(z=>`<option value="${z}"${z===tz?" selected":""}>${z.replace(/_/g," ")}</option>`).join("");
  $("tzsel").addEventListener("change",e=>{tz=e.target.value;day="";slot=0;month="";regroup();paint()})})();

const regroup=()=>{groups={};slots.forEach(t=>{(groups[dayKey(t)]=groups[dayKey(t)]||[]).push(t)});keys=Object.keys(groups).sort();
  if(day&&!groups[day]){day="";slot=0}
  if(!month&&keys.length)month=keys[0].slice(0,7)};
const paint=()=>{
  if(!slot)step=1;
  $("bpick").hidden=step!==1;$("bfields").hidden=step!==2;
  if(!keys.length){$("cmonth").textContent="";$("cgrid").innerHTML='<p class="load">No open times right now. Please email us at info@compugeniusdigital.com.</p>';$("tcol").hidden=true;return}
  const y=+month.slice(0,4),m=+month.slice(5,7),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),n=new Date(Date.UTC(y,m,0)).getUTCDate();
  $("cmonth").textContent=MONTHS[m-1]+" "+y;
  $("cprev").disabled=month<=keys[0].slice(0,7);$("cnext").disabled=month>=keys[keys.length-1].slice(0,7);
  let g=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>`<span class="dow">${d}</span>`).join("")+"<span></span>".repeat(first);
  for(let d=1;d<=n;d++){const k=month+"-"+String(d).padStart(2,"0");
    g+=groups[k]?`<button type="button" class="cd" data-day="${k}" aria-pressed="${k===day}" aria-label="${longDay(groups[k][0])}">${d}</button>`:`<span class="cd off">${d}</span>`}
  $("cgrid").innerHTML=g;
  $("tcol").hidden=!day;
  if(day){$("tday").textContent=longDay(groups[day][0]);
    $("times").innerHTML=groups[day].map(t=>t===slot?`<span class="tsel"><span class="chip on">${timeLbl(t)}</span><button type="button" class="chip next" id="tnext">Next</button></span>`:`<button type="button" class="chip" data-slot="${t}">${timeLbl(t)}</button>`).join("")}
  const w=slot?`${timeLbl(slot)} to ${timeLbl(slot+minutes*60)}, ${F({weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(slot*1000)} (${tzName()})`:"";
  $("bsum").textContent=w;$("bfwhen").textContent=w;$("bfwhen").hidden=step!==2;
};
const load=async()=>{
  try{const r=await fetch("book.php",{cache:"no-store"});const j=await r.json();if(!j.ok)throw 0;slots=j.slots;minutes=j.minutes;if(!slots.includes(slot))slot=0;regroup();paint()}
  catch(e){$("cgrid").innerHTML='<p class="load">We could not load the open times. Please refresh the page, or email us at info@compugeniusdigital.com.</p>'}
};
const shift=d=>{let y=+month.slice(0,4),m=+month.slice(5,7)+d;if(m<1){m=12;y--}if(m>12){m=1;y++}month=y+"-"+String(m).padStart(2,"0");paint()};
$("cprev").addEventListener("click",()=>shift(-1));$("cnext").addEventListener("click",()=>shift(1));
$("bform").addEventListener("click",e=>{
  const d=e.target.closest("[data-day]"),s=e.target.closest("[data-slot]"),nx=e.target.closest("#tnext"),bk=e.target.closest("#bback");
  if(!d&&!s&&!nx&&!bk)return;
  $("berr").textContent="";$("bfail").classList.remove("show");
  if(d){day=d.dataset.day;slot=0}
  if(s)slot=+s.dataset.slot;
  if(nx)step=2;
  if(bk)step=1;
  paint();
  if(d&&matchMedia("(max-width:640px)").matches)$("tcol").scrollIntoView({block:"nearest"});
  if(s&&$("tnext"))$("tnext").focus();
  if(nx){$("b-name").focus({preventScroll:true});$("bform").scrollIntoView({block:"nearest"})}
});

const icsTime=t=>new Date(t*1000).toISOString().replace(/[-:]|\.\d{3}/g,"");
const done=(t,list,link)=>{
  const title="Call with Compugenius Digital",note="Free call with Compugenius Digital."+(link?"\n\nJoin with Google Meet: "+link:"")+(list?"\n\nYour list:\n"+list:"");
  $("bwhen").textContent=fullLbl(t)+" ("+tzName()+")";
  $("gcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(title)+"&dates="+icsTime(t)+"/"+icsTime(t+minutes*60)+"&details="+encodeURIComponent(note)+(link?"&location="+encodeURIComponent(link):"");
  if(link&&$("blink")){$("blink").href=link;$("blink").textContent=link.replace("https://","")}
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Compugenius Digital//Booking//EN","BEGIN:VEVENT","UID:"+t+"@compugeniusdigital.com","DTSTAMP:"+icsTime(Date.now()/1000|0),"DTSTART:"+icsTime(t),"DTEND:"+icsTime(t+minutes*60),"SUMMARY:"+title,...(link?["LOCATION:"+link]:[]),"DESCRIPTION:"+note.replace(/\n/g,"\\n").replace(/,/g,"\\,"),"END:VEVENT","END:VCALENDAR"].join("\r\n");
  $("ics").href="data:text/calendar;charset=utf-8,"+encodeURIComponent(ics);
  $("bform").hidden=true;$("bdone").hidden=false;$("bdone").focus();$("bdone").scrollIntoView({block:"start"});if($("qbox"))$("qbox").hidden=true;$("bfwhen").hidden=true;
  if(window.CG_LIST)window.CG_LIST.clear();
};

$("bform").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=id=>$(id).value.trim();
  $("bfail").classList.remove("show");
  if(step<2||!slot)return;
  if(!v("b-name")||!/^\S+@\S+\.\S+$/.test(v("b-email"))||v("b-phone").replace(/\D/g,"").length<7){$("berr").textContent="Please add your name, a valid email address and your mobile number.";return}
  $("berr").textContent="";
  const list=window.CG_LIST?window.CG_LIST.text():"",t=slot;
  const d=new FormData();d.append("slot",t);d.append("tz",tz);d.append("name",v("b-name"));d.append("email",v("b-email"));d.append("phone",v("b-phone"));d.append("business",v("b-biz"));d.append("help",v("b-help"));d.append("services",list);d.append("website",$("b-web").value);
  busy=true;$("bsend").disabled=true;$("bsend").textContent="Booking...";let j=null;
  try{const r=await fetch("book.php",{method:"POST",body:d});j=await r.json()}catch(x){}
  busy=false;$("bsend").disabled=false;$("bsend").textContent="Book my free call";
  if(j&&j.ok){if(window.cgt)cgt("generate_lead",{lead_type:"booked call"});done(t,list,j.link||"")}
  else if(j&&j.why==="taken"){slot=0;$("berr").textContent="Sorry, that time was just taken. Please pick another time.";load()}
  else if(j&&j.why==="details")$("berr").textContent="Please check your name, email address and mobile number.";
  else $("bfail").classList.add("show");
});
load();
})();
