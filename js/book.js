/* Compugenius Digital: booking page. Shows open times in the visitor's own time zone and books one. */
(function(){
const $=id=>document.getElementById(id);
if(!$("bform"))return;
let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
const fmt=(o)=>new Intl.DateTimeFormat("en-US",o);
const dayKey=t=>fmt({year:"numeric",month:"2-digit",day:"2-digit"}).format(t*1000);
const dayLbl=t=>fmt({weekday:"short",month:"short",day:"numeric"}).format(t*1000);
const timeLbl=t=>fmt({hour:"numeric",minute:"2-digit"}).format(t*1000);
const fullLbl=t=>fmt({weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(t*1000)+" at "+timeLbl(t);
let slots=[],minutes=30,day="",slot=0,busy=false;
$("tzn").textContent=tz?"Times are shown in your time zone: "+tz.replace(/_/g," "):"Times are shown in your local time.";

let step=1;
const paint=()=>{
  const groups={};slots.forEach(t=>{(groups[dayKey(t)]=groups[dayKey(t)]||[]).push(t)});
  const keys=Object.keys(groups);
  if(!keys.length){step=1;$("bstep").textContent="Pick a day";$("bsum").hidden=$("times").hidden=$("bfields").hidden=true;$("days").hidden=false;$("days").innerHTML='<p class="load">No open times right now. Please email us at info@compugeniusdigital.com.</p>';return}
  if(step>1&&!groups[day]){step=1;slot=0}
  if(step>2&&!slot)step=2;
  $("bstep").textContent=["Step 1 of 3: Pick a day","Step 2 of 3: Pick a time","Step 3 of 3: Add your details"][step-1];
  $("days").hidden=step!==1;$("times").hidden=step!==2;$("bfields").hidden=step!==3;$("bsum").hidden=step===1;
  if(step===1)$("days").innerHTML=keys.map(k=>`<button type="button" class="chip" data-day="${k}">${dayLbl(groups[k][0])}</button>`).join("");
  if(step===2)$("times").innerHTML=groups[day].map(t=>`<button type="button" class="chip" data-slot="${t}">${timeLbl(t)}</button>`).join("");
  if(step>1)$("bsum").innerHTML=`<p><span>Day</span><b>${dayLbl(groups[day][0])}</b><button type="button" class="lnk" data-go="1">change</button></p>`+(step===3?`<p><span>Time</span><b>${timeLbl(slot)} (${minutes} minutes)</b><button type="button" class="lnk" data-go="2">change</button></p>`:"");
};
const load=async()=>{
  try{const r=await fetch("book.php",{cache:"no-store"});const j=await r.json();if(!j.ok)throw 0;slots=j.slots;minutes=j.minutes;if(!slots.includes(slot))slot=0;paint()}
  catch(e){$("days").innerHTML='<p class="load">We could not load the open times. Please refresh the page, or email us at info@compugeniusdigital.com.</p>'}
};
$("bform").addEventListener("click",e=>{
  const d=e.target.closest("[data-day]"),s=e.target.closest("[data-slot]"),g=e.target.closest("[data-go]");
  if(!d&&!s&&!g)return;
  $("berr").textContent="";
  if(d){day=d.dataset.day;slot=0;step=2}
  if(s){slot=+s.dataset.slot;step=3}
  if(g){step=+g.dataset.go;slot=0}
  paint();
  if(s)$("b-name").focus({preventScroll:true});
  $("bform").scrollIntoView({block:"nearest"});
});

const icsTime=t=>new Date(t*1000).toISOString().replace(/[-:]|\.\d{3}/g,"");
const done=(t,list,link)=>{
  const title="Call with Compugenius Digital",note="Free call with Compugenius Digital."+(link?"\n\nJoin with Google Meet: "+link:"")+(list?"\n\nYour list:\n"+list:"");
  $("bwhen").textContent=fullLbl(t)+(tz?" ("+tz.replace(/_/g," ")+")":"");
  $("gcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(title)+"&dates="+icsTime(t)+"/"+icsTime(t+minutes*60)+"&details="+encodeURIComponent(note)+(link?"&location="+encodeURIComponent(link):"");
  if(link&&$("blink")){$("blink").href=link;$("blink").textContent=link.replace("https://","")}
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Compugenius Digital//Booking//EN","BEGIN:VEVENT","UID:"+t+"@compugeniusdigital.com","DTSTAMP:"+icsTime(Date.now()/1000|0),"DTSTART:"+icsTime(t),"DTEND:"+icsTime(t+minutes*60),"SUMMARY:"+title,...(link?["LOCATION:"+link]:[]),"DESCRIPTION:"+note.replace(/\n/g,"\\n").replace(/,/g,"\\,"),"END:VEVENT","END:VCALENDAR"].join("\r\n");
  $("ics").href="data:text/calendar;charset=utf-8,"+encodeURIComponent(ics);
  $("bform").hidden=true;$("bdone").hidden=false;$("bdone").focus();$("bdone").scrollIntoView({block:"start"});if($("qbox"))$("qbox").hidden=true;
  if(window.CG_LIST)window.CG_LIST.clear();
};

$("bform").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=id=>$(id).value.trim();
  $("bfail").classList.remove("show");
  if(step<3||!slot)return;
  if(!v("b-name")||!/^\S+@\S+\.\S+$/.test(v("b-email"))||v("b-phone").replace(/\D/g,"").length<7){$("berr").textContent="Please add your name, a valid email address and your mobile number.";return}
  $("berr").textContent="";
  const list=window.CG_LIST?window.CG_LIST.text():"",t=slot;
  const d=new FormData();d.append("slot",t);d.append("tz",tz);d.append("name",v("b-name"));d.append("email",v("b-email"));d.append("phone",v("b-phone"));d.append("business",v("b-biz"));d.append("help",v("b-help"));d.append("services",list);d.append("website",$("b-web").value);
  busy=true;$("bsend").disabled=true;$("bsend").textContent="Booking...";let j=null;
  try{const r=await fetch("book.php",{method:"POST",body:d});j=await r.json()}catch(x){}
  busy=false;$("bsend").disabled=false;$("bsend").textContent="Book my free call";
  if(j&&j.ok)done(t,list,j.link||"");
  else if(j&&j.why==="taken"){slot=0;$("berr").textContent="Sorry, that time was just taken. Please pick another time.";load()}
  else if(j&&j.why==="details")$("berr").textContent="Please check your name, email address and mobile number.";
  else $("bfail").classList.add("show");
});
load();
})();
