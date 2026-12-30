// Tests the actual Pocket controller, including real game input logic in a DOM/canvas stub.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const source =
  ["sky", "ice", "nova"]
    .map((n) => fs.readFileSync(__dirname + "/pocket/" + n + ".js", "utf8"))
    .join("\n") +
  "\n" +
  fs
    .readFileSync(require("node:path").join(__dirname, "pocket.html"), "utf8")
    .split("<script>")[1]
    .split("</script>")[0];
function make(saved = {}) {
  const nodes = new Map(),
    timers = [];
  let stored = JSON.stringify(saved);
  const noop = () => {};
  const paint = new Proxy(
    {
      createLinearGradient() {
        return { addColorStop() {} };
      },
    },
    { get: (o, k) => o[k] ?? noop },
  );
  function el() {
    return {
      style: {},
      children: [],
      classList: { add: noop, remove: noop },
      append(...a) {
        this.children.push(...a);
      },
      replaceChildren(...a) {
        this.children = a;
      },
      getContext() {
        return paint;
      },
      setAttribute: noop,
      addEventListener: noop,
      setPointerCapture: noop,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    };
  }
  const c = vm.createContext({
    document: {
      getElementById(id) {
        if (!nodes.has(id)) nodes.set(id, el());
        return nodes.get(id);
      },
      createElement: el,
      documentElement: {},
    },
    window: { addEventListener: noop },
    localStorage: {
      getItem: () => stored,
      setItem: (k, v) => {
        stored = v;
      },
    },
    setTimeout: (f, ms) => {
      timers.push({ f, ms });
      return timers.length;
    },
    clearTimeout: noop,
    requestAnimationFrame: noop,
    matchMedia: () => ({ matches: false }),
    performance: { now: () => 0 },
    confirm: () => true,
  });
  vm.runInContext(source, c);
  assert.equal(nodes.get("cover").hidden, false);
  assert.equal(vm.runInContext("game", c), null);
  assert.deepEqual(JSON.parse(stored), saved);
  nodes.get("play").onclick();
  assert.equal(nodes.get("cover").hidden, true);
  return {
    run: (s) => vm.runInContext(s, c),
    nodes,
    timers,
    save: () => JSON.parse(stored),
  };
}
const a = make(),
  run = a.run,
  node = (id) => a.nodes.get(id),
  map = () => node("mapList").children;
assert.equal(run("index"), 0);
assert.equal(node("next").disabled, true);
assert.deepEqual(
  map().map((b) => b.disabled),
  [false, true, true],
);
run("next()");
assert.equal(run("index"), 0);
assert.equal(run("load(2)"), false);
assert.equal(run("index"), 0);
map()[1].onclick();
assert.equal(run("index"), 0);
node("swipe").onpointerdown({ clientY: 100, pointerId: 1 });
node("swipe").onpointerup({ clientY: 20 });
assert.equal(run("index"), 0);
run("game.press('jump');for(let i=0;i<160;i++)game.update(1/60);game.draw()");
assert.match(node("hud2").textContent, /× 1/);
const enter = () => {
  assert.equal(run("transition"), true);
  a.timers.findLast((t) => t.ms === 1900).f();
};
const routes = [
  "s s g s g",
  "g s ss g s",
  "s g ss s gg",
  "ss gg s g ss g",
  "g ss gg ss g gg",
  "gg ss gg s ss gg",
];
run("game.press('jump')");
for (const [j, r] of routes.entries()) {
  const taps = new Set();
  r.split(" ").forEach((o, i) => {
    let t = 1.55 + i * (j >= 3 ? 1.53 : 1.83);
    taps.add(Math.round((t - (o.length === 2 ? 0.54 : 0.39)) * 60));
    if (o.length === 2) taps.add(Math.round((t - 0.21) * 60));
  });
  run(
    `for(let i=0;i<631&&!transition;i++){if([${[...taps]}].includes(i))game.press('jump');game.update(1/60)}game.draw()`,
  );
  console.log(node("hud1").textContent, node("hud2").textContent);
}
enter();
assert.equal(run("index"), 1);
assert.equal(run("load(2)"), false);
run("game.press('right');game.press('undo');game.press('hint');game.draw()");
for (const seq of [
  "RDLU",
  "ULURDL",
  "RULRDLDL",
  "LDRDRURUDL",
  "DRDLRULURULR",
  "DRULULRDLRDLUR",
]) {
  for (const k of seq)
    run(
      `for(let i=0;i<84;i++)game.update(1/60);game.press('${{ U: "up", D: "down", L: "left", R: "right" }[k]}')`,
    );
  run("game.draw();for(let i=0;i<55&&!transition;i++)game.update(1/60)");
}
enter();
assert.equal(run("index"), 2);
run("game.press('jump');for(let i=0;i<2400;i++)game.update(1/60);game.draw()");
assert.match(node("hud1").textContent, /♥ 0/);
for (let wave = 0; wave < 3; wave++) {
  if (wave) run("game.press('shield')");
  run(`game.press('jump');for(let i=0;i<16;i++){
let theta=(i+${wave * 2})*2.47;game.pointer('pointerdown',180+131*Math.cos(theta),174+109*Math.sin(theta));for(let j=0;j<115&&!transition;j++)game.update(1/60)}game.draw()`);
  console.log(node("hud1").textContent, node("hud2").textContent);
}
enter();
assert.deepEqual(a.save().cleared, [0, 1, 2]);
// Returning to the title during the completion animation persists the legal successor.
const exiting = make({last:0,cleared:[],lang:"zh"});
exiting.run("cleared()");
exiting.nodes.get("home").onclick();
assert.equal(exiting.run("index"),1);
assert.equal(exiting.save().last,1);
assert.deepEqual(exiting.save().cleared,[0]);
const reload = make(a.save());
assert.equal(reload.run("index"), 2);
assert.equal(reload.run("load(0)"), true);
assert.equal(reload.run("load(2)"), true);
reload.nodes.get("resetPocket").onclick();
assert.equal(reload.run("index"), 0);
assert.deepEqual(
  reload.nodes.get("mapList").children.map((b) => b.disabled),
  [false, true, true],
);
const old = make({ last: 2, cleared: [1], lang: "zh" });
assert.equal(old.run("index"), 0);
assert.equal(old.run("isUnlocked(2)"), false);
assert.deepEqual(old.save().cleared, [1]);
console.log(
  "PASS: no skip via map, swipe, next, or load; real level 1 + 2 + 3 clears unlock in order; automatic transition, replay, reload, reset, and old progress migration.",
);
