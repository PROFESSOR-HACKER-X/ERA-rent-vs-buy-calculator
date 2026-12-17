"use strict";
function monthlyPayment(principal,annualRatePct,years){
 const n=Math.round(years*12);if(principal<=0||n<=0)return 0;
 const r=annualRatePct/100/12;if(r===0)return principal/n;
 return principal*r/(1-Math.pow(1+r,-n));}
function remainingBalance(principal,annualRatePct,termYears,afterYears){
 const n=Math.round(termYears*12),k=Math.min(n,Math.round(afterYears*12));
 if(principal<=0)return 0;const r=annualRatePct/100/12,pay=monthlyPayment(principal,annualRatePct,termYears);
 if(r===0)return Math.max(0,principal-pay*k);
 return Math.max(0,principal*Math.pow(1+r,k)-pay*(Math.pow(1+r,k)-1)/r);}
function compareRentBuy(o){
 const down=o.price*o.downPct/100,loan=o.price-down;
 const pay=monthlyPayment(loan,o.rate,o.term);
 function rentTotal(years){let total=0,monthly=o.rent;
  for(let y=0;y<years;y++){total+=monthly*12;monthly*=1+o.rentUp/100;}return total;}
 function buyNet(years){const months=Math.min(years,o.term)*12;
  const homeValue=o.price*Math.pow(1+o.growth/100,years);
  const equity=homeValue-remainingBalance(loan,o.rate,o.term,years);
  return down+pay*months-equity;}
 let breakEven=null;
 for(let y=1;y<=40;y++){if(buyNet(y)<=rentTotal(y)){breakEven=y;break;}}
 return{down,loan,pay,rentTotal:rentTotal(o.years),buyNet:buyNet(o.years),breakEven,
  homeValue:o.price*Math.pow(1+o.growth/100,o.years),
  balance:remainingBalance(loan,o.rate,o.term,o.years)};}
if(typeof document!=="undefined"){
const ids=["price","downPct","rate","term","rent","rentUp","years","growth"];
function fmt(n){return "Rs "+Math.round(n).toLocaleString("en-US");}
function calc(){const v={};ids.forEach(id=>v[id]=+document.getElementById(id).value);
 const verdict=document.getElementById("verdict");
 if(!(v.price>0&&v.downPct>=0&&v.downPct<=100&&v.rate>=0&&v.term>=1&&v.rent>=0&&v.years>=1)){
  verdict.textContent="Please enter valid positive values to compare.";return;}
 const r=compareRentBuy(v);
 const diff=Math.abs(r.rentTotal-r.buyNet);
 verdict.textContent=r.buyNet<r.rentTotal
  ?"Verdict: Buying wins over "+v.years+" years — about "+fmt(diff)+" cheaper than renting."
  :"Verdict: Renting wins over "+v.years+" years — about "+fmt(diff)+" cheaper than buying.";
 const cards=[["Monthly loan payment",fmt(r.pay),"vs rent "+fmt(v.rent)+"/month"],
  ["Down payment",fmt(r.down),"Loan amount "+fmt(r.loan)],
  ["Break-even year",r.breakEven?("Year "+r.breakEven):"After 40 years","Buying cheaper from here"],
  ["Home value at end",fmt(r.homeValue),"After "+v.years+" years"],
  ["Loan left at end",fmt(r.balance),"Equity "+fmt(r.homeValue-r.balance)],
  ["Stay length",v.years+" years","Loan term "+v.term+" years"]];
 document.getElementById("results").innerHTML=cards.map(c=>
  '<div class="stat"><b style="font-size:20px">'+c[1]+'</b><span>'+c[0]+'</span><div class="small">'+c[2]+'</div></div>').join("");
 document.getElementById("rentTotal").textContent=fmt(r.rentTotal);
 document.getElementById("buyTotal").textContent=fmt(Math.max(0,r.buyNet));
 const max=Math.max(r.rentTotal,r.buyNet,1);
 document.getElementById("rentBar").style.width=(r.rentTotal/max*100)+"%";
 document.getElementById("buyBar").style.width=(Math.max(0,r.buyNet)/max*100)+"%";}
ids.forEach(id=>document.getElementById(id).addEventListener("input",calc));
calc();}
if(typeof module!=="undefined")module.exports={monthlyPayment,remainingBalance,compareRentBuy};
