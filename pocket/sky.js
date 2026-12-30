function sky() {
  const colors = [
    ["#89e1ff", "#65c599"],
    ["#ffcb96", "#ef8880"],
    ["#baa4ff", "#8273c7"],
  ];
  let stage = 0,
    t = 0,
    y = 240,
    v = 0,
    jumps = 0,
    mode = "ready",
    score = 0,
    bank = 0,
    fails = 0,
    miss = 0,
    flash = 0;
  const speed = () => 145 + stage * 10;
  // Positions are expressed in seconds of travel. Each route ends on solid ground.
  const routes = [
    "s s g s g",
    "g s ss g s",
    "s g ss s gg",
    "ss gg s g ss g",
    "g ss gg ss g gg",
    "gg ss gg s ss gg",
  ];
  function objects() {
    return routes[stage]
      .split(" ")
      .map((type, i) => ({
        type,
        time: 1.55 + i * (stage >= 3 ? 1.53 : 1.83),
        w: type.length === 2 ? 94 : 41,
      }));
  }
  let track = objects();
  function press(k) {
    if (!["jump", "up", "reset"].includes(k)) return;
    if (mode === "lost") {
      score = bank;
      t = 0;
      y = 240;
      jumps = v = 0;
      track = objects();
    }
    if (mode !== "run") {
      mode = "run";
      return;
    }
    if (jumps < 2) {
      v = -346;
      jumps++;
    }
  }
  function update(dt) {
    if (mode !== "run") return;
    if (fails >= 3) dt *= 0.8;
    t += dt;
    flash -= dt;
    v += 900 * dt;
    y += v * dt;
    let gap = false;
    for (const o of track) {
      const dx = (o.time - t) * speed();
      if (Math.abs(dx) < o.w / 2 + (o.type[0] === "s" ? 3 : -4)) {
        if (o.type[0] === "g") gap = true;
        else if (y > 219) mode = "lost";
      }
      if (
        !o.got &&
        Math.abs(dx) < 18 &&
        Math.abs(y - 11 - (o.type.length === 2 ? 126 : 169)) < 23
      ) {
        o.got = true;
        score++;
        flash = 0.28;
      }
    }
    if (y >= 240 && y <= 254 && !gap && v >= 0) {
      v = jumps = 0;
      y = 240;
    }
    if (y > 254 || mode === "lost") {
      mode = "lost";
      miss++;
      fails++;
      return;
    }
    if (t >= 10.5) {
      if (stage === 5) return cleared();
      stage++;
      fails = 0;
      bank = score;
      t = 0;
      track = objects();
      toast(T("存档旗！", "Checkpoint!") + " ⚑ " + (stage + 1));
    }
  }
  function draw() {
    const [sky, land] = colors[Math.floor(stage / 2)],
      d = t * speed();
    rect(0, 0, W, H, sky);
    circle(276, 85, 36, "#fff4be");
    for (let i = 0; i < 6; i++) {
      let x = ((i * 113 + 1200 - d * 0.22) % 600) - 90,
        h = 78 + (i % 3) * 30;
      circle(x, h, 21, "#ffffffad");
      rect(x - 37, h, 80, 13, "#ffffffad");
    }
    for (let i = 0; i < 9; i++)
      circle(
        ((i * 74 + 1650 - d * 0.45) % 550) - 70,
        244,
        55 + (i % 3) * 19,
        land,
      );
    rect(0, 240, W, 80, "#584775");
    rect(0, 240, W, 10, "#fff1bd");
    for (let i = 0; i < 16; i++)
      rect(i * 26 - (d % 26), 258 + (i % 2) * 13, 15, 7, "#776597");
    for (const o of track) {
      const x = 66 + (o.time - t) * speed(),
        l = x - o.w / 2;
      if (o.type[0] === "g") {
        rect(l, 240, o.w, 80, sky);
        label("⌄", x, 270, "white", 20);
      } else
        for (let a = 0; a < o.w - 5; a += 19)
          for (let j = 0; j < 10; j++)
            rect(
              l + a + 9 - j,
              217 + j * 2.3,
              2 * j + 1,
              3,
              j < 3 ? "#fff" : "#ed3853",
            );
      if (o.type.length === 2 && !o.got) label("↑↑", x, 102, "#49376c", 15);
      if (!o.got) gem(x, o.type.length === 2 ? 126 : 169);
    }
    const end = 66 + (10.5 - t) * speed();
    if (stage === 5) door(end, 196, true);
    else {
      rect(end, 169, 4, 71, "white");
      rect(end, 169, 30, 18, "#ff5069");
    }
    if (jumps)
      for (let i = 1; i < 6; i++)
        circle(60 - i * 7, y - 10 - i * v * 0.018, 5 - i * 0.7, "#fff9");
    pixel(58, y - 22, 2, "#fa6345", !jumps);
    if (flash > 0) label("+1", 66, y - 44 + flash * 40, "#563073", 19);
    rect(20, 45, 320, 4, "#fff8");
    rect(20, 45, (320 * t) / 10.5, 4, "#ff714c");
    status(
      (fails >= 3 ? T("慢速 ", "Slow ") : "") + "⚑ " + (stage + 1) + "/6",
      "◆ " + score + "/33   × " + miss,
    );
    if (mode !== "run") {
      rect(32, 95, 296, 59, "#382851ed");
      label(
        mode === "ready"
          ? T("点击起跑 · 连点二段跳", "Tap to run · Double jump")
          : T("再点一次，从旗帜出发", "Tap to retry from flag"),
        180,
        130,
        "white",
        16,
      );
    }
  }
  return {
    press,
    update,
    draw,
    pointer(type) {
      if (type === "pointerdown") press("jump");
    },
    setup() {
      const title = T("起跑 / 跳跃 ↑", "Run / Jump ↑");
      controls([[title, title, "jump", { cls: "primary", hold: true }]]);
    },
  };
}
