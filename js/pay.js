/* Compugenius Digital: Buy now page. Shows the chosen package, takes the buyer's details and sends them to pay.php,
   which opens the Clover payment page for the exact price. Prices are checked again on the server. */
(function(){
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const q=new URLSearchParams(location.search),id=q.get("s"),k=+q.get("k"),SV=window.CG_SERVICES||{},TR=window.CG_TIERS||{},SZ=["Small","Medium","Large"];
const t=TR[id];
if(!SV[id]||!t||!(k>=0&&k<=2)){$("pays").innerHTML='<h2>Choose a package first</h2><p>Open any service, pick Small, Medium or Large and press "Buy now".</p><p style="margin-top:14px"><a class="btn" href="services.html">See services and prices</a></p>';return}
const price=t[k],unit=t[3],monthly=unit==="a month";
$("pays").innerHTML=`<h2>Your package</h2><p class="payk">${esc(SZ[k])} package</p><p class="payt">${esc(SV[id])}</p>
<p class="payp"><b>$${price}</b> ${esc(unit)}</p>${monthly?'<p class="payx">This payment is for the first month. We send a payment link for each later month, and you can stop any time before the next month.</p>':""}
<p class="payx">If your job needs more than this package covers, we tell you the price in writing before any extra work.</p>
<p><a href="services.html#s${esc(id)}">See what is included, or change the package</a></p>`;
$("payf").hidden=false;$("psend").textContent=`Pay $${price} now`;
let busy=false;
$("payf").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=x=>$(x).value.trim();
  if(!v("p-first")||!v("p-last")||!/^\S+@\S+\.\S+$/.test(v("p-email"))){$("perr").textContent="Please add your first name, last name and a valid email address.";return}
  $("perr").textContent="";busy=true;$("psend").disabled=true;$("psend").textContent="Opening the payment page...";
  const d=new FormData();d.append("s",id);d.append("k",k);d.append("first",v("p-first"));d.append("last",v("p-last"));d.append("email",v("p-email"));d.append("phone",v("p-phone"));d.append("biz",v("p-biz"));d.append("website",$("p-web").value);
  let r=null;try{const x=await fetch("pay.php",{method:"POST",body:d});r=await x.json()}catch(x){}
  if(r&&r.ok&&r.href&&!r.manual){location.href=r.href;return}
  busy=false;$("psend").disabled=false;$("psend").textContent=`Pay $${price} now`;
  if(r&&r.ok&&r.manual){$("payf").hidden=true;$("paym").hidden=false;
    $("paym").innerHTML=`<h2>One last step</h2><p>We have your details. On the next page, type the amount <b>$${price}.00</b> and write <b>${esc(SV[id])} (${esc(SZ[k])})</b> in the note box.</p><p style="margin-top:16px"><a class="btn" href="${esc(r.href)}" rel="noopener">Pay $${price} with Clover</a></p>`;return}
  $("perr").innerHTML=(r&&r.error?esc(r.error)+" ":"We could not open the payment page. ")+'Please try again, or <a href="book.html">book a free call</a> and we will send you a payment link.'});
})();
