/* Compugenius Digital: Buy now page. Shows the chosen package (one service in one size, or an industry package),
   takes the buyer's details and sends them to pay.php, which opens the Clover payment page for the exact price.
   Every price is worked out again on the server, and that is the one that counts. */
(function(){
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const q=new URLSearchParams(location.search),id=q.get("s"),k=+q.get("k"),pk=q.get("pk"),SV=window.CG_SERVICES||{},TR=window.CG_TIERS||{},PK=window.CG_PKGS||{},SZ=["Small","Medium","Large"];
let price,split,title,note,send={};
const offer='<p class="offer"><b>Christmas offer.</b> This is an introductory price. The price may go up later, and we may end this offer at any time.</p>';
const more='<p class="payx">If your job needs more than this package covers, we tell you the price in writing before any extra work.</p>';
if(pk&&PK[pk]){const ids=PK[pk][1];let one=0,mon=0;ids.forEach(i=>{const t=TR[i];if(t[3]==="a month")mon+=t[0];else one+=t[0]});
  one=Math.floor(one*.9);mon=Math.floor(mon*.9);price=one+mon;split=!mon;title=PK[pk][0]+" package";note=title;send={pk};
  $("pays").innerHTML=`<h2>Your package</h2><p class="payk">Industry package</p><p class="payt">${esc(PK[pk][0])}</p>
<p class="payp"><b>$${price}</b> ${mon?"first payment":"one time"}</p>${mon?`<p class="payx">This is $${one} one time plus $${mon} for the first month. The monthly price is an introductory price for the first month only. It may go up after that. We tell you the price before each later month, and you can stop any time before the next month.</p>`:""}${offer}
<p class="payl">Small size of each service:</p><ul class="payu">${ids.map(i=>`<li><a href="services.html#s${i}">${esc(SV[i])}</a></li>`).join("")}</ul>${more}
<p><a href="packages.html">See all industry packages</a></p>`}
else if(SV[id]&&TR[id]&&k>=0&&k<=2){const t=TR[id],unit=t[3],monthly=unit==="a month";price=t[k];split=!monthly;title=SV[id];note=`${SV[id]} (${SZ[k]})`;send={s:id,k};
  $("pays").innerHTML=`<h2>Your package</h2><p class="payk">${esc(SZ[k])} package</p><p class="payt">${esc(SV[id])}</p>
<p class="payp"><b>$${price}</b> ${esc(unit)}</p>${monthly?'<p class="payx">This payment is for the first month, at the introductory price. The price may go up after that. We tell you the price and send a payment link for each later month, and you can stop any time before the next month.</p>':""}${offer}${more}
<p><a href="services.html#s${esc(id)}">See what is included, or change the package</a></p>`}
else{$("pays").innerHTML='<h2>Choose a package first</h2><p>Open any service, pick Small, Medium or Large and press "Buy now".</p><p style="margin-top:14px"><a class="btn" href="services.html">See services and prices</a></p>';return}
/* two ways to pay (not when something in it is monthly): in full at the price shown, or in two halves at a slightly higher total */
const total2=Math.ceil(price*1.2/10)*10,half=total2/2;let plan="full";
const due=()=>plan==="half"?half:price,label=()=>`Pay $${due()} now`;
if(split){$("payo").hidden=false;$("payo").innerHTML=`<legend>How do you want to pay?</legend>
<label class="payc"><input type="radio" name="plan" value="full" checked><span><b>Pay in full: $${price}</b><small>Best price. You save $${total2-price}.</small></span></label>
<label class="payc"><input type="radio" name="plan" value="half"><span><b>Pay half now: $${half}</b><small>Then $${half} before we deliver. Total $${total2}.</small></span></label>`;
  $("payo").addEventListener("change",e=>{plan=e.target.value==="half"?"half":"full";$("psend").textContent=label()})}
$("payf").hidden=false;$("psend").textContent=label();
let busy=false;
$("payf").addEventListener("submit",async e=>{e.preventDefault();if(busy)return;const v=x=>$(x).value.trim();
  if(!v("p-first")||!v("p-last")||!/^\S+@\S+\.\S+$/.test(v("p-email"))){$("perr").textContent="Please add your first name, last name and a valid email address.";return}
  $("perr").textContent="";busy=true;if(window.cgt)cgt("begin_checkout",{currency:"USD",value:due()});$("psend").disabled=true;$("psend").textContent="Opening the payment page...";
  const d=new FormData();Object.keys(send).forEach(x=>d.append(x,send[x]));d.append("plan",plan);d.append("first",v("p-first"));d.append("last",v("p-last"));d.append("email",v("p-email"));d.append("phone",v("p-phone"));d.append("biz",v("p-biz"));d.append("website",$("p-web").value);
  let r=null;try{const x=await fetch("pay.php",{method:"POST",body:d});r=await x.json()}catch(x){}
  if(r&&r.ok&&r.href&&!r.manual){location.href=r.href;return}
  busy=false;$("psend").disabled=false;$("psend").textContent=label();
  if(r&&r.ok&&r.manual){$("payf").hidden=true;$("paym").hidden=false;
    $("paym").innerHTML=`<h2>One last step</h2><p>We have your details. On the next page, type the amount <b>$${due()}.00</b> and write <b>${esc(note)}${plan==="half"?", first half":""}</b> in the note box.</p><p style="margin-top:16px"><a class="btn" href="${esc(r.href)}" rel="noopener">Pay $${due()} with Clover</a></p>`;return}
  $("perr").innerHTML=(r&&r.error?esc(r.error)+" ":"We could not open the payment page. ")+'Please try again, or <a href="book.html">book a free call</a> and we will send you a payment link.'});
})();
