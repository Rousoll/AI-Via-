/* One tick is one second. Both junctions receive exactly the same cars; only the signal logic differs. */
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function Junction(smart){ this.smart = smart; this.q = [[], [], [], []]; this.phase = 0; this.age = 0; this.amber = 0; this.done = 0; this.wait = 0; this.eDone = 0; this.eWait = 0; }
/* arms: 0 north, 1 south (phase 0), 2 east, 3 west (phase 1) */
Junction.prototype.wants = function(){
  var q = this.q, p = this.phase, own = q[p * 2].length + q[p * 2 + 1].length, other = q[2 - p * 2].length + q[3 - p * 2].length;
  if (!this.smart) return this.age >= 30;
  function e(a){ return a.some(function(c){ return c.e; }); }
  if (e(q[p * 2]) || e(q[p * 2 + 1])) return false; if (e(q[2 - p * 2]) || e(q[3 - p * 2])) return this.age >= 3;
  return this.age >= 8 && other > 0 && (own === 0 || (this.age >= 12 && other > own + 2) || this.age >= 40);
};
Junction.prototype.tick = function(now){
  if (this.amber > 0) { if (--this.amber === 0) { this.phase = 1 - this.phase; this.age = 0; } return; }
  this.age++; if (now % 2 === 0) for (var i = 0; i < 2; i++) { var c = this.q[this.phase * 2 + i].shift(); if (c) { this.done++; this.wait += now - c.at; if (c.e) { this.eDone++; this.eWait += now - c.at; } } }
  if (this.wants()) this.amber = 3;
};
/* average wait counts cars still in the queue too, so a blocked road cannot hide */
Junction.prototype.average = function(now){ var w = this.wait, n = this.done; this.q.forEach(function(a){ a.forEach(function(c){ w += now - c.at; n++; }); }); return n ? w / n : 0; };
function World(load, seed){ this.now = 0; this.load = load; this.r = rng(seed || 7); this.j = [new Junction(false), new Junction(true)]; this.side = 0; }
World.prototype.add = function(arm, e){ var at = this.now; this.j.forEach(function(j){ j.q[arm].push({at: at, e: !!e, c: j.done + j.q[arm].length}); }); };
World.prototype.tick = function(){ this.now++; if (this.now % 90 === 0) this.side = 1 - this.side; for (var a = 0; a < 4; a++) { var busy = (a < 2 ? 0 : 1) === this.side; if (this.r() < this.load * (busy ? .055 : .018)) this.add(a); } var n = this.now; this.j.forEach(function(j){ j.tick(n); }); };
if (typeof module !== 'undefined') module.exports = {World: World};
