(function(){
  var C = window.TaxFreeCalc, rows = document.getElementById("rows");
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
  function yen(n){return "¥"+Number(n).toLocaleString("en-US");}
  function today(){var d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
  function addRow(v){
    v=v||{};var tr=document.createElement("tr");
    tr.innerHTML='<td><input type="text" class="store" placeholder="e.g. Drugstore A" aria-label="Store" value="'+esc(v.store||"")+'"></td>'+
    '<td><input type="date" class="date" aria-label="Purchase date" value="'+(v.date||today())+'"></td>'+
    '<td><input type="number" class="total" min="0" step="1" inputmode="numeric" placeholder="11000" aria-label="Receipt total including tax" value="'+(v.total||"")+'"></td>'+
    '<td><input type="number" class="food" min="0" step="1" inputmode="numeric" placeholder="0" aria-label="Of which food and drink" value="'+(v.food||"")+'"></td>'+
    '<td style="text-align:center"><input type="checkbox" class="carried" aria-label="Will carry every item out" '+(v.carried===false?"":"checked")+'></td>'+
    '<td><button type="button" class="sec del" aria-label="Remove row">×</button></td>';
    tr.querySelector(".del").onclick=function(){tr.remove();run();};
    rows.appendChild(tr);
  }
  function read(){
    return Array.prototype.map.call(rows.children,function(tr){return {
      store:tr.querySelector(".store").value,date:tr.querySelector(".date").value,
      total:tr.querySelector(".total").value,food:tr.querySelector(".food").value,carried:tr.querySelector(".carried").checked};});
  }
  function run(){
    var rec=read();
    var r=C.compute(rec,{departure:document.getElementById("dep").value,feePct:document.getElementById("feePct").value,feeFixed:document.getElementById("feeFixed").value});
    var out=document.getElementById("out");
    if(!r.groups.length){out.innerHTML='<p class="small">Enter at least one receipt (date and total including tax).</p>';return;}
    if(window.jtfcCalcUsed) window.jtfcCalcUsed();
    var h='<div class="card"><div class="small">Estimated refund after fees</div><div class="big">'+yen(r.net)+'</div>'+
      '<div class="small">Refundable consumption tax '+yen(r.totalRefund)+' − fees '+yen(r.totalFees)+'</div></div>';
    r.warnings.forEach(function(w){h+='<div class="res mid">'+esc(w)+'</div>';});
    r.groups.forEach(function(g){
      var cls=!g.eligible||g.expired?"no":(g.note?"mid":"ok");
      var tag=!g.eligible?"Not eligible":g.expired?"Too late":"Eligible";
      h+='<div class="res '+cls+'"><span class="tag">'+tag+'</span> · '+esc(g.store)+' · '+g.date+'<br>'+
        'Paid '+yen(g.total)+' (≈ '+yen(g.excl)+' before tax; tax '+yen(g.tax)+') · Refund '+yen(g.refund)+
        (g.fee?' − fee '+yen(g.fee):'')+' · <b>Customs check by '+g.deadline+'</b>'+
        (g.borderline?'<br><span class="small">Within a few yen of the ¥5,000 line. Stores round differently, so check the receipt.</span>':'')+
        (g.note?'<br><span class="small">'+esc(g.note)+'</span>':'')+'</div>';
    });
    out.innerHTML=h;
  }
  document.getElementById("add").onclick=function(){addRow();};
  document.getElementById("form").addEventListener("input",run);
  document.getElementById("form").addEventListener("change",run);
  addRow({store:"Example drugstore",date:today(),total:11000,food:3000});
  addRow();
  run();
})();
