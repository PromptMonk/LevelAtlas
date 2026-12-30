function ice() {
  const maps = [
    "@.*..#......*...#....#...",
    "..###......*#...*.#@*...#",
    "#.*...@.....#..#..#...#*.##....#*..#",
    "....##..###...@.#**..#..#*....##..*#",
    "*.....*#.@#.#.#....#...#..##........##.*.##**...#",
    "##**#@##.#......#.#.*#*...#....#..#......*..#...#",
  ];
  const arrows = { left: "←", up: "↑", down: "↓", right: "→" };
  let round = 0,
    board,
    n,
    step,
    s,
    history,
    trail,
    fade,
    hint,
    start,
    won = 0,
    par,
    medals = 0;
  function reset() {
    board = maps[round];
    n = Math.sqrt(board.length);
    step = 260 / n;
    s = {
      p: board.indexOf("@"),
      stars: [...board].flatMap((v, i) => (v === "*" ? [i] : [])),
    };
    history = [];
    trail = [];
    hint = "";
    par = solve(s).length;
  }
  function slide({ p, stars }, key, path = []) {
    const d = { left: -1, right: 1, up: -n, down: n }[key];
    while (
      board[p + d] &&
      board[p + d] !== "#" &&
      (Math.abs(d) > 1 || Math.floor(p / n) === Math.floor((p + d) / n))
    ) {
      path.push(p);
      p += d;
      stars = stars.filter((i) => i !== p);
    }
    return { p, stars };
  }
  function solve(initial) {
    const q = [[initial, []]],
      seen = new Set();
    for (const [a, path] of q) {
      if (!a.stars.length) return path;
      const id = [a.p, ...a.stars].join(",");
      if (seen.has(id)) continue;
      seen.add(id);
      for (const key in arrows) q.push([slide(a, key), path.concat(key)]);
    }
    return null;
  }
  reset();
  function press(k) {
    if (won) return;
    hint = "";
    trail = [];
    if (k === "reset") return reset();
    if (k === "undo") {
      s = history.pop() || s;
      return;
    }
    if (k === "hint") {
      const path = solve(s);
      if (path) hint = arrows[path[0]];
      else toast(T("这里无解，请撤销或重置", "Dead end · undo or reset"));
      return;
    }
    if (!arrows[k]) return;
    const next = slide(s, k, trail);
    if (next.p === s.p) return;
    history.push(s);
    s = next;
    fade = 0.48;
    if (!s.stars.length) {
      won = 0.85;
      if (history.length === par) medals++;
    }
  }
  function update(dt) {
    fade -= dt;
    if (won && (won -= dt) <= 0) {
      won = 0;
      if (round === 5) return cleared();
      round++;
      reset();
    }
  }
  function draw() {
    rect(0, 0, W, H, "#24345a");
    const x = (i) => 50 + step * ((i % n) + 0.5),
      y = (i) => 47 + step * (Math.floor(i / n) + 0.5);
    for (let i = 0; i < board.length; i++) {
      const a = x(i) - step / 2,
        b = y(i) - step / 2;
      if (board[i] === "#") {
        rect(a + 1, b + 2, step - 2, step - 3, "#585896");
        rect(a + 1, b, step - 2, step - 8, "#8584cd");
        line(a + 6, b + 4, a + step - 7, b + 4, "#bab8ee", 3);
      } else {
        rect(a + 1, b + 1, step - 2, step - 2, i % 3 ? "#bcf4ed" : "#abebe9");
        line(a + 6, b + 14, a + 14, b + 6, "#fff9", 3);
      }
    }
    if (fade > 0)
      for (const i of trail) circle(x(i), y(i), 4 + fade * 10, "#42b9cf");
    for (const i of s.stars) {
      for (let j = 0; j < 5; j++)
        circle(
          x(i) + 8 * Math.cos(j * 1.257),
          y(i) + 8 * Math.sin(j * 1.257),
          6,
          "#f35884",
        );
      circle(x(i), y(i), 6, "#ffea75");
    }
    const a = x(s.p),
      b = y(s.p);
    circle(a, b, 16, "#22365b");
    circle(a, b + 3, 12, "white");
    for (const dx of [-5, 5]) circle(a + dx, b, 2, "#22365b");
    rect(a - 3, b + 3, 6, 4, "#ff9930");
    if (hint) {
      circle(a, b, 17, "#fa8552");
      label(hint, a, b + 7, "white", 24);
    }
    if (won) {
      rect(47, 140, 266, 48, "#203860ef");
      label(
        history.length === par
          ? T("★ 最佳路线", "★ Perfect route")
          : T("星花集齐！", "All blooms!"),
        180,
        171,
        "white",
        18,
      );
    }
    status(
      "❄ " + (round + 1) + "/6   ★ " + medals,
      T("步数 ", "Moves ") + history.length + " / " + T("最优 ", "Par ") + par,
    );
  }
  return {
    draw,
    press,
    update,
    pointer(type, x, y) {
      if (type === "pointerdown") start = [x, y];
      if (type === "pointercancel") start = null;
      if (type !== "pointerup" || !start) return;
      const dx = x - start[0],
        dy = y - start[1];
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 12)
        press(
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? "right"
              : "left"
            : dy > 0
              ? "down"
              : "up",
        );
    },
    setup() {
      controls([
        ...Object.entries(arrows).map(([k, v]) => [
          v,
          T(v, k),
          k,
          { cls: "tiny" },
        ]),
        ...[
          [T("撤销", "Undo"), "undo"],
          ["↻", "reset"],
          ["?", "hint"],
        ].map(([v, k]) => [
          v,
          T({ undo: "撤销", reset: "重置", hint: "提示" }[k], k),
          k,
          { cls: "tiny" },
        ]),
      ]);
    },
  };
}
