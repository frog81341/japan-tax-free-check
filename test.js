var C = require("./calc.js"), assert = require("assert");
assert.strictEqual(C.deadline("2026-11-01"), "2027-01-30");       // NTA official example
assert.strictEqual(C.deadline("2026-12-05"), "2027-03-05");
var r = C.compute([{store:"A",date:"2026-12-01",total:11000,food:0,carried:true}], {});
assert.strictEqual(r.groups[0].tax, 1000); assert.strictEqual(r.groups[0].refund, 1000);
// below minimum: 5,499 incl at 10% => 4,999 excl
r = C.compute([{store:"A",date:"2026-12-01",total:5499,food:0}], {}); assert.strictEqual(r.groups[0].eligible, false); assert.strictEqual(r.totalRefund, 0);
// two receipts same store/day combine
r = C.compute([{store:"A",date:"2026-12-01",total:3300,food:0},{store:"a ",date:"2026-12-01",total:3300,food:0}], {}); assert.strictEqual(r.groups.length,1); assert.strictEqual(r.groups[0].eligible,true);
// food 8%
r = C.compute([{store:"F",date:"2026-12-01",total:10800,food:10800}], {}); assert.strictEqual(r.groups[0].tax, 800);
// not carried
r = C.compute([{store:"A",date:"2026-12-01",total:11000,food:0,carried:false}], {}); assert.strictEqual(r.totalRefund,0===0?0:0);
// expired
r = C.compute([{store:"A",date:"2026-11-01",total:11000,food:0}], {departure:"2027-01-31"}); assert.strictEqual(r.groups[0].expired,true);
r = C.compute([{store:"A",date:"2026-11-01",total:11000,food:0}], {departure:"2027-01-30"}); assert.strictEqual(r.groups[0].expired,false);
// fees
r = C.compute([{store:"A",date:"2026-12-01",total:11000,food:0}], {feePct:20,feeFixed:100}); assert.strictEqual(r.net, 700);
console.log("ok");
