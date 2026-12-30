function nova() {
  const gold = "#ffeb74",
    red = "#ff527c",
    mint = "#59ffdf";
  let wave = 0,
    mode = "ready",
    x,
    y,
    hp,
    max = 5,
    speed = 134,
    count,
    age,
    inv,
    dash,
    cool,
    foes,
    pulse,
    target,
    lastTap,
    beam,
    spawn,
    damage = 0,
    tries = 0,
    ring = 0;
  function reset() {
    ring = 0;
    x = 180;
    y = 174;
    hp = max + Math.min(4, tries);
    count = age = dash = cool = pulse = spawn = 0;
    inv = 1;
    foes = [];
    target = beam = null;
    lastTap = -1;
  }
  reset();
  function star(i = count) {
    const a = (i + wave * 2) * 2.47;
    return [180 + 131 * Math.cos(a), 174 + 109 * Math.sin(a)];
  }
  function setup() {
    const items =
      mode === "choose"
        ? [
            [T("疾速 +25%", "Speed +25%"), "power"],
            [T("护盾 +3", "Armor +3"), "shield"],
          ]
        : [
            [
              mode === "lost"
                ? T("重试本波", "Retry wave")
                : mode === "ready"
                  ? T("出发", "Launch")
                  : T("冲刺", "Dash"),
              "jump",
            ],
          ];
    controls(items.map(([v, k]) => [v, v, k, { cls: "primary" }]));
  }
  function press(k) {
    if (mode === "choose") {
      if (!["power", "shield"].includes(k)) return;
      if (k === "power") speed *= 1.25;
      else max += 3;
      wave++;
      tries = 0;
      reset();
      mode = "ready";
      setup();
      return;
    }
    if (!["left", "right", "up", "down", "jump", "reset"].includes(k)) return;
    if (mode !== "run") {
      reset();
      mode = "run";
      setup();
      return;
    }
    if (k === "jump" && cool <= 0) {
      dash = 0.24;
      inv = Math.max(inv, 0.45);
      cool = 2.6;
    }
  }
  function hit() {
    if (inv > 0 || mode !== "run") return;
    hp--;
    damage++;
    inv = 2.2;
    if (!hp) {
      mode = "lost";
      tries++;
      setup();
    }
  }
  function update(dt) {
    if (mode !== "run") return;
    age += dt;
    cool -= dt;
    dash -= dt;
    inv -= dt;
    pulse -= dt;
    spawn -= dt;
    const dx = Number(held.has("right")) - Number(held.has("left")),
      dy = Number(held.has("down")) - Number(held.has("up"));
    if (dx || dy) target = null;
    const a = target ? target[0] - x : dx * 300,
      b = target ? target[1] - y : dy * 300;
    const f = Math.min(
      1,
      (speed * dt * (dash > 0 ? 2.6 : 1)) / Math.max(0.01, Math.hypot(a, b)),
    );
    x = clamp(x + a * f, 13, 347);
    y = clamp(y + b * f, 50, 307);
    if (spawn <= 0) {
      const angle = age * 4.1;
      foes.push({
        x: 180 + 227 * Math.cos(angle),
        y: 174 + 210 * Math.sin(angle),
        life: 8,
      });
      spawn = 2 - wave * 0.52;
    }
    foes = foes.filter((o) => (o.life -= dt) > 0);
    for (const o of foes) {
      const dist = Math.hypot(x - o.x, y - o.y) || 1;
      o.x += ((x - o.x) / dist) * (40 + wave * 10) * dt;
      o.y += ((y - o.y) / dist) * (40 + wave * 10) * dt;
      if (dist < 18) hit();
    }
    if (wave && age > 1) {
      if (!beam) beam = { vertical: Math.floor(age) % 2 === 1, x, y, t: 0 };
      beam.t += dt;
      if (
        beam.t >= 1 &&
        beam.t < 1.33 &&
        Math.abs(beam.vertical ? x - beam.x : y - beam.y) < 18
      )
        hit();
      if (beam.t > 3.1 - wave * 0.47) beam = null;
    }
    if (wave === 2) {
      ring = (age % 6) * 48;
      if (ring > 30 && Math.abs(Math.hypot(x - 180, y - 174) - ring) < 9) hit();
    }
    if (mode !== "run") return;
    const [sx, sy] = star();
    if (Math.hypot(x - sx, y - sy) < 21) {
      pulse = 0.46;
      foes = foes.filter((o) => Math.hypot(x - o.x, y - o.y) > 107);
      if (++count % 4 === 0) hp = Math.min(max + Math.min(4, tries), hp + 1);
      if (count === 16) {
        if (wave === 2) return cleared();
        mode = "choose";
        setup();
      }
    }
  }
  function draw() {
    rect(0, 0, W, H, "#131736");
    for (let i = 0; i < 100; i++)
      rect((i * 113) % 359, (i * i * 7) % 320, 2, 2, "#575584");
    for (let r = 32; r < 200; r += 40) {
      cx.beginPath();
      cx.arc(180, 174, r, 0, 7);
      cx.strokeStyle = "#302e58";
      cx.lineWidth = 1;
      cx.stroke();
    }
    if (wave === 2) {
      cx.beginPath();
      cx.arc(180, 174, ring, 0, 7);
      cx.lineWidth = 4;
      cx.strokeStyle = red;
      cx.stroke();
      circle(180, 174, 34, "#592855");
      for (let i = count; i < 16; i++)
        circle(
          180 + 30 * Math.cos(i * 0.393),
          174 + 30 * Math.sin(i * 0.393),
          5,
          red,
        );
      circle(180, 174, 15, red);
      circle(180 + 4 * Math.cos(age), 174, 8, "#261e49");
    }
    if (beam && beam.t < 1.33) {
      const c = beam.t < 1 ? "#ff527c44" : red;
      if (beam.vertical) rect(beam.x - 11, 40, 22, 280, c);
      else rect(0, beam.y - 11, W, 22, c);
      if (beam.t < 1) label("!", beam.x, beam.y, red, 23);
    }
    const [sx, sy] = star();
    if (count < 15) {
      const [u, v] = star(count + 1);
      line(sx, sy, u, v, "#ffee922b");
      circle(u, v, 5, "#fff7");
    }
    circle(sx, sy, 19 + 3 * Math.sin(age * 6), "#ffee8133");
    gem(sx, sy, gold);
    for (const o of foes) {
      circle(o.x, o.y, 10, red);
      rect(o.x - 7, o.y - 3, 14, 5, "#370e38");
      circle(o.x, o.y, 2, "white");
    }
    if (pulse > 0) {
      cx.beginPath();
      cx.arc(x, y, 107 * (1 - pulse / 0.46), 0, 7);
      cx.strokeStyle = mint;
      cx.lineWidth = 3;
      cx.stroke();
    }
    if (target) line(x, y, ...target, "#6affed66");
    circle(x, y, inv > 0 ? 16 : 12, inv > 0 ? "#fff9" : "#50edff55");
    circle(x, y, 10, mint);
    circle(x, y, 6, "#14395f");
    circle(x + 2, y - 2, 3, "white");
    rect(15, 38, 94 * clamp(1 - cool / 2.6, 0, 1), 4, mint);
    status(
      (wave === 2
        ? T("首领", "BOSS")
        : T("波次 ", "Wave ") + (wave + 1) + "/3") +
        "   ♥ " +
        hp,
      "◆ " + count + "/16   " + T("受击 ", "Hits ") + damage,
    );
    if (mode !== "run") {
      rect(20, 121, 320, 100, "#292655f7");
      const choice = mode === "choose",
        lost = mode === "lost";
      label(
        choice
          ? T("补给站 · 选择强化", "Dock · choose a boost")
          : lost
            ? T("护盾耗尽", "Shields down")
            : wave === 2
              ? T("收集 16 星击碎星核", "16 stars to break the core")
              : T("捕获 16 颗亮星", "Catch 16 bright stars"),
        180,
        160,
        gold,
        18,
      );
      label(
        choice
          ? T("1 疾速   /   2 护盾", "1 Speed   /   2 Armor")
          : lost
            ? T("点按重试本波", "Tap to retry wave")
            : wave === 2
              ? T("冲刺穿越红环！", "Dash through red rings!")
              : wave
                ? T("红线预警，及时离开！", "Move away from red lines!")
                : T(
                    "拖动出发 · 双击冲刺",
                    "Drag to start · Double tap to dash",
                  ),
        180,
        193,
        "white",
        14,
      );
    }
  }
  return {
    setup,
    press,
    update,
    draw,
    pointer(type, a, b, pointerId) {
      if (type === "pointerdown" && mode !== "choose") {
        if (mode !== "run" || age - lastTap < 0.29) press("jump");
        lastTap = age;
        target = [a, b];
      } else if (
        type === "pointermove" &&
        mode === "run" &&
        target &&
        C.hasPointerCapture?.(pointerId)
      )
        target = [a, b];
    },
  };
}
