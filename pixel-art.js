/**
 * 8-Bit Arcade Pixel-Art Sprite & Scene Renderer
 * Crisp pixel grids pre-rendered to offscreen canvases (imageSmoothingEnabled = false)
 */
(function () {
  const HERO_PALETTES = [
    // P1: 蒼藍拳聖 (Blue Martial Artist)
    {
      O: "#0b0f19", // outline
      H: "#1e293b", // hair
      h: "#334155", // hair highlight
      B: "#facc15", // headband / belt / gold trim
      S: "#fde68a", // skin
      s: "#f59e0b", // skin shadow
      E: "#0f172a", // eyes
      C: "#2563eb", // main armor / gi
      c: "#60a5fa", // armor highlight
      d: "#1d4ed8", // armor shadow
      W: "#f8fafc", // undershirt / white trim
      G: "#38bdf8", // glowing gloves / energy
      P: "#1e3a8a", // pants
      K: "#0f172a", // boots
      A: "#7dd3fc", // attack aura
    },
    // P2: 疾風遊俠 (Emerald Ranger)
    {
      O: "#0b0f19",
      H: "#14532d",
      h: "#22c55e",
      B: "#fde047",
      S: "#fde68a",
      s: "#f59e0b",
      E: "#0f172a",
      C: "#16a34a",
      c: "#4ade80",
      d: "#15803d",
      W: "#ecfdf5",
      G: "#a3e635",
      P: "#14532d",
      K: "#1c1917",
      A: "#86efac",
    },
    // P3: 烈焰鬥士 (Flame Brawler)
    {
      O: "#0b0f19",
      H: "#9a3412",
      h: "#fb923c",
      B: "#fef08a",
      S: "#fde68a",
      s: "#f59e0b",
      E: "#0f172a",
      C: "#ea580c",
      c: "#fb923c",
      d: "#c2410c",
      W: "#fff7ed",
      G: "#facc15",
      P: "#7c2d12",
      K: "#1c1917",
      A: "#fdba74",
    },
    // P4: 紫電法劍 (Violet Striker)
    {
      O: "#0b0f19",
      H: "#3b0764",
      h: "#c084fc",
      B: "#38bdf8",
      S: "#fde68a",
      s: "#f59e0b",
      E: "#0f172a",
      C: "#9333ea",
      c: "#c084fc",
      d: "#7e22ce",
      W: "#faf5ff",
      G: "#e879f9",
      P: "#4c1d95",
      K: "#0f172a",
      A: "#d8b4fe",
    },
    // P5: 櫻花女俠 (Sakura Fighter)
    {
      O: "#0b0f19",
      H: "#831843",
      h: "#f472b6",
      B: "#fde047",
      S: "#fde68a",
      s: "#f59e0b",
      E: "#0f172a",
      C: "#db2777",
      c: "#f472b6",
      d: "#be185d",
      W: "#fdf2f8",
      G: "#fbcfe8",
      P: "#831843",
      K: "#1f2937",
      A: "#f9a8d4",
    },
    // P6: 冰晶騎士 (Cyan Knight)
    {
      O: "#0b0f19",
      H: "#164e63",
      h: "#67e8f9",
      B: "#f8fafc",
      S: "#fde68a",
      s: "#f59e0b",
      E: "#0f172a",
      C: "#0891b2",
      c: "#22d3ee",
      d: "#0e7490",
      W: "#ecfeff",
      G: "#67e8f9",
      P: "#155e75",
      K: "#0f172a",
      A: "#a5f3fc",
    },
  ];

  // 16x20 Hero Sprites (facing RIGHT)
  const HERO_IDLE_0 = [
    ".....OOOOOO.....",
    "....OHhHHHHHO...",
    "...OHHHHHHHHHO..",
    "..BBOBBBBBBBBO..",
    ".B..OSSSSSSSO...",
    "....OSSESSSESO..",
    "....OSSSSSSSO...",
    ".....OssssSO....",
    "....OOCWWCCOO...",
    "...OCcCWWCcCCO..",
    "..OOGCcWWcCCGO..",
    "..OOGCBBBBCCGO..",
    "...OOCdCCdCCO...",
    "....OPPPPPPO....",
    "....OPPOOOPPO...",
    "....OPPO.OPPO...",
    "....OPPO.OPPO...",
    "...OKKKO.OKKKO..",
    "...OOOOO.OOOOO..",
    "................",
  ];

  const HERO_IDLE_1 = [
    "................",
    ".....OOOOOO.....",
    "....OHhHHHHHO...",
    "...OHHHHHHHHHO..",
    ".BBBOBBBBBBBBO..",
    "....OSSSSSSSO...",
    "....OSSESSSESO..",
    "....OSSSSSSSO...",
    ".....OssssSO....",
    "....OOCWWCCOO...",
    "...OCcCWWCcCCO..",
    "..OOGCcWWcCCGO..",
    "..OOGCBBBBCCGO..",
    "...OOCdCCdCCO...",
    "....OPPPPPPO....",
    "....OPPOOOPPO...",
    "....OPPO.OPPO...",
    "...OKKKO.OKKKO..",
    "...OOOOO.OOOOO..",
    "................",
  ];

  const HERO_WALK_0 = [
    ".....OOOOOO.....",
    "....OHhHHHHHO...",
    "...OHHHHHHHHHO..",
    ".BBBOBBBBBBBBO..",
    "....OSSSSSSSO...",
    "....OSSESSSESO..",
    "....OSSSSSSSO...",
    ".....OssssSO....",
    "....OOCWWCCOO...",
    "...OCcCWWCcCGO..",
    "..OOGCcWWcCCGO..",
    "...OOCBBBBCCO...",
    "....OCdCCdCO....",
    "...OOPPPPPPOO...",
    "..OPPO...OOPPO..",
    "..OPPO....OPPO..",
    ".OKKKO....OKKKO.",
    ".OOOOO....OOOOO.",
    "................",
    "................",
  ];

  const HERO_WALK_1 = [
    "................",
    ".....OOOOOO.....",
    "....OHhHHHHHO...",
    "...OHHHHHHHHHO..",
    "..BBOBBBBBBBBO..",
    ".B..OSSSSSSSO...",
    "....OSSESSSESO..",
    "....OSSSSSSSO...",
    ".....OssssSO....",
    "...OOOCWWCCOO...",
    "..OGCcCWWCcCO...",
    "...OOCcWWcCCGO..",
    "....OCBBBBCCO...",
    "....OPPPPPPO....",
    ".....OPPOOPPO...",
    "....OPPO.OPPO...",
    "....OKKKOOKKKO..",
    "....OOOOOOOOOO..",
    "................",
    "................",
  ];

  // 22x20 Hero Attack (extended power punch + energy burst!)
  const HERO_ATTACK = [
    ".....OOOOOO...........",
    "....OHhHHHHHO.........",
    "...OHHHHHHHHHO........",
    ".BBBOBBBBBBBBO........",
    "....OSSSSSSSO.........",
    "....OSSESSSESO...A....",
    "....OSSSSSSSO....AA...",
    ".....OssssSO....AWA...",
    "....OOCWWCCOOOOOGGGA..",
    "...OCcCWWCcCCCCGGGWAA.",
    "..OOGCcWWcCCCCCGGGWAA.",
    "...OOCBBBBCOOOOGGGGA..",
    "....OCdCCdCO.....AA...",
    "...OOPPPPPPOO....A....",
    "..OPPO...OOPPO........",
    "..OPPO....OPPO........",
    ".OKKKO....OKKKO.......",
    ".OOOOO....OOOOO.......",
    "......................",
    "......................",
  ];

  // 20x12 Knocked Out sprite
  const HERO_KO = [
    "....................",
    "....................",
    "....OOOO............",
    "...OHHHHO..OOOOO....",
    "..OBBSSSBOOCCCCCGO..",
    "..OSSSSSSOCBBBBCCO..",
    "..OOssssOOCPPPPPKKO.",
    "....OOOO..OOOOOOOO..",
    "....................",
    "....................",
  ];

  // 16x20 Street Punk Enemy (mohawk + sunglasses + spiked vest)
  const ENEMY_PALETTE = {
    O: "#0b0f19",
    M: "#ef4444", // red mohawk
    m: "#fca5a5", // mohawk tip
    S: "#fed7aa", // skin
    s: "#fb923c", // skin shadow
    G: "#0f172a", // sunglasses
    g: "#38bdf8", // sunglass glint
    V: "#dc2626", // leather vest
    v: "#f87171", // vest highlight
    T: "#1f2937", // dark shirt
    B: "#fbbf24", // belt buckle
    P: "#374151", // jeans
    K: "#111827", // boots
    F: "#facc15", // punch flash
  };

  const ENEMY_WALK_0 = [
    "......OmmO......",
    ".....OMMMMO.....",
    "....OOMMMMOO....",
    "....OSSSSSSO....",
    "....OGgGGgGO....",
    "....OSSSSSSO....",
    ".....OssssO.....",
    "...OOVTTTTVOO...",
    "..OVvVTTTTVvVO..",
    "..OSOVTTTTVOSO..",
    "...OOVTBBTVOO...",
    "....OVTTTTVO....",
    "...OOPPPPPPOO...",
    "..OPPO...OOPPO..",
    "..OPPO....OPPO..",
    ".OKKKO....OKKKO.",
    ".OOOOO....OOOOO.",
    "................",
  ];

  const ENEMY_WALK_1 = [
    "................",
    "......OmmO......",
    ".....OMMMMO.....",
    "....OOMMMMOO....",
    "....OSSSSSSO....",
    "....OGgGGgGO....",
    "....OSSSSSSO....",
    ".....OssssO.....",
    "...OOVTTTTVOO...",
    "..OSOVTTTTVvVO..",
    "...OOVTTTTVOSO..",
    "....OVTBBTVO....",
    "....OPPPPPPO....",
    ".....OPPOOPPO...",
    "....OPPO.OPPO...",
    "....OKKKOOKKKO..",
    "....OOOOOOOOOO..",
    "................",
  ];

  const ENEMY_ATTACK = [
    "......OmmO............",
    ".....OMMMMO...........",
    "....OOMMMMOO..........",
    "....OSSSSSSO..........",
    "....OGgGGgGO..........",
    "....OSSSSSSO..........",
    ".....OssssO.....FF....",
    "...OOVTTTTVOOOOSFF....",
    "..OVvVTTTTVVVVSSFFF...",
    "...OOVTTTTVVVVSSFFF...",
    "....OVTBBTVOOOOSFF....",
    "....OPPPPPPO....FF....",
    "...OPPO..OPPO.........",
    "..OPPO....OPPO........",
    "..OKKKO..OKKKO........",
    "..OOOOO..OOOOO........",
    "......................",
    "......................",
  ];

  // 24x24 Giant Pixel-Art Demon Boss!
  const BOSS_PALETTE = {
    O: "#09040f",
    R: "#facc15", // horns / crown
    r: "#f59e0b", // horn shadow
    H: "#7e22ce", // boss head/skin
    h: "#a855f7", // highlight
    E: "#ef4444", // glowing red eyes
    e: "#fef08a", // eye pupil
    A: "#581c87", // dark armor
    a: "#9333ea", // armor highlight
    C: "#b91c1c", // crimson cape
    c: "#ef4444", // cape highlight
    G: "#fbbf24", // gold chestplate & belt
    F: "#f97316", // fire fist
    f: "#fef08a", // fire core
    K: "#1e1b4b", // armored boots
  };

  const BOSS_WALK_0 = [
    "...OO..............OO...",
    "..ORRO....OOOO....ORRO..",
    "..ORrO..OOHhhHOO..OrRO..",
    "...ORrOOHHHHHHHHOOrRO...",
    "....OOOHHHHHHHHHHOOO....",
    ".....OOHHEeHHEeHHOO.....",
    ".....OOHHHHHHHHHHOO.....",
    "......OOHHGGGGHHOO......",
    "...OOOOOAAAAAAAAOOOOO...",
    "..OAAaAAAGGGGGAAAaAAO...",
    ".OAAaAAGGGGGGGGAAaAAAO..",
    ".OCAAaAAGGGGGAAAaAACO...",
    ".OCCOAAaAAAAAAAaAAOCCO..",
    ".OCCO.OOGGGGGGGGO.OCCO..",
    ".OCCO..OAAAAAAAAO.OCCO..",
    "..OCO..OAAAOOAAAO..OCO..",
    ".......OAAO..OAAO.......",
    "......OAAAO..OAAAO......",
    "......OKKKO..OKKKO......",
    ".....OKKKKO..OKKKKO.....",
    ".....OOOOOO..OOOOOO.....",
    "........................",
  ];

  const BOSS_WALK_1 = [
    "........................",
    "...OO..............OO...",
    "..ORRO....OOOO....ORRO..",
    "..ORrO..OOHhhHOO..OrRO..",
    "...ORrOOHHHHHHHHOOrRO...",
    "....OOOHHHHHHHHHHOOO....",
    ".....OOHHEeHHEeHHOO.....",
    ".....OOHHHHHHHHHHOO.....",
    "......OOHHGGGGHHOO......",
    "...OOOOOAAAAAAAAOOOOO...",
    "..OAAaAAAGGGGGAAAaAAO...",
    ".OAAaAAGGGGGGGGAAaAAAO..",
    ".OCCAAaAAGGGGGAAAaAACO..",
    ".OCCOAAaAAAAAAAaAAOCCO..",
    "..OCO.OOGGGGGGGGO..OCO..",
    ".......OAAAAAAAAO.......",
    ".......OAAAOOAAAO.......",
    ".......OAAO..OAAO.......",
    "......OKKKO..OKKKO......",
    "......OKKKO..OKKKO......",
    "......OOOOO..OOOOO......",
    "........................",
  ];

  const BOSS_ATTACK = [
    "...OO..............OO.......",
    "..ORRO....OOOO....ORRO......",
    "..ORrO..OOHhhHOO..OrRO......",
    "...ORrOOHHHHHHHHOOrRO.......",
    "....OOOHHHHHHHHHHOOO........",
    ".....OOHHEeHHEeHHOO....FF...",
    ".....OOHHHHHHHHHHOO...FffF..",
    "......OOHHGGGGHHOO...FffffF.",
    "...OOOOOAAAAAAAAOOOOOFffffF.",
    "..OAAaAAAGGGGGAAAAAAAFffffF.",
    ".OAAaAAGGGGGGGGAAAAAAFffffF.",
    ".OCAAaAAGGGGGAAAOOOOOFffffF.",
    ".OCCO.OOGGGGGGGGO.....FffF..",
    "..OCO..OAAAAAAAAO......FF...",
    "......OAAAOOAAAO............",
    ".....OAAO....OAAO...........",
    "....OAAAO....OAAAO..........",
    "....OKKKO....OKKKO..........",
    "...OKKKKO....OKKKKO.........",
    "...OOOOOO....OOOOOO.........",
    "............................",
    "............................",
  ];

  // 16x16 Pixel-Art Supply Crate
  const CRATE_PALETTE = {
    O: "#291507",
    B: "#78350f", // wood border
    W: "#d97706", // wood plank
    w: "#f59e0b", // wood highlight
    d: "#92400e", // wood shadow
    M: "#64748b", // iron corner
    m: "#cbd5e1", // iron shine
    Q: "#fef08a", // question mark
    q: "#facc15", // question shadow
  };

  const CRATE_GRID = [
    "OOOOOOOOOOOOOOOO",
    "OMmBBBBBBBBBBmMO",
    "OMmWWWWWWWWWWmMO",
    "OBBWWwwwwwwWWBBO",
    "OBBWwWWQQWWwWBBO",
    "OBBWWQqqqqQWWBBO",
    "OBBWWQqWWQqWWBBO",
    "OBBWWWWWWQqWWBBO",
    "OBBWWWWWQqWWWBBO",
    "OBBWWWWQqWWWWBBO",
    "OBBWWWWWWWWWdBBO",
    "OBBWWWWQqWWWdBBO",
    "OBBWWddddddWdBBO",
    "OMmWWWWWWWWWWmMO",
    "OMmBBBBBBBBBBmMO",
    "OOOOOOOOOOOOOOOO",
  ];

  // Compile grid into offscreen canvas (normal + flipped)
  function compileSprite(grid, palette, scale = 3) {
    const h = grid.length;
    const w = grid[0].length;
    const make = (flip) => {
      const c = document.createElement("canvas");
      c.width = w * scale;
      c.height = h * scale;
      const g = c.getContext("2d");
      g.imageSmoothingEnabled = false;
      for (let y = 0; y < h; y++) {
        const row = grid[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          const col = palette[ch];
          if (!col) continue;
          g.fillStyle = col;
          const dx = flip ? (w - 1 - x) * scale : x * scale;
          g.fillRect(dx, y * scale, scale, scale);
        }
      }
      return c;
    };
    return { right: make(false), left: make(true), w: w * scale, h: h * scale };
  }

  // Pre-compile all sprites once at load
  const SPRITES = {
    heroes: HERO_PALETTES.map((pal) => ({
      idle: [compileSprite(HERO_IDLE_0, pal, 4), compileSprite(HERO_IDLE_1, pal, 4)],
      walk: [compileSprite(HERO_WALK_0, pal, 4), compileSprite(HERO_WALK_1, pal, 4)],
      attack: compileSprite(HERO_ATTACK, pal, 4),
      ko: compileSprite(HERO_KO, pal, 4),
    })),
    enemy: {
      walk: [compileSprite(ENEMY_WALK_0, ENEMY_PALETTE, 4), compileSprite(ENEMY_WALK_1, ENEMY_PALETTE, 4)],
      attack: compileSprite(ENEMY_ATTACK, ENEMY_PALETTE, 4),
    },
    boss: {
      walk: [compileSprite(BOSS_WALK_0, BOSS_PALETTE, 5), compileSprite(BOSS_WALK_1, BOSS_PALETTE, 5)],
      attack: compileSprite(BOSS_ATTACK, BOSS_PALETTE, 5),
    },
    crate: compileSprite(CRATE_GRID, CRATE_PALETTE, 3),
  };

  // Pre-generated twinkling pixel stars
  const STARS = Array.from({ length: 58 }, (_, i) => ({
    x: (i * 97 + 23) % 1120,
    y: (i * 41 + 10) % 115,
    size: i % 4 === 0 ? 3 : 2,
    phase: i * 0.7,
  }));

  const NEON_SIGNS = [
    { text: "語詞道場", color: "#38bdf8", glow: "rgba(56,189,248,0.45)" },
    { text: "語詞格鬥", color: "#f472b6", glow: "rgba(244,114,182,0.45)" },
    { text: "國語王者", color: "#facc15", glow: "rgba(250,204,21,0.45)" },
    { text: "KO 挑戰", color: "#4ade80", glow: "rgba(74,222,128,0.45)" },
  ];

  function drawArcadeBackground(ctx, camX, GAME_WIDTH, GAME_HEIGHT, Z_MIN, now, customSigns) {
    ctx.imageSmoothingEnabled = false;
    const signs = Array.isArray(customSigns) && customSigns.length > 0 ? customSigns : NEON_SIGNS;

    // 1. 8-bit banded retro night sky gradient
    const skyBands = ["#060918", "#0b1128", "#111b3c", "#18244e", "#202c5e"];
    const bandH = Math.ceil(Z_MIN / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(0, i * bandH, GAME_WIDTH, bandH + 1);
    }

    // 2. Twinkling pixel stars
    for (const st of STARS) {
      const blink = Math.sin(now / 420 + st.phase);
      ctx.fillStyle = blink > 0.2 ? "#fef08a" : "#94a3b8";
      ctx.fillRect(st.x, st.y, st.size, st.size);
    }

    // 3. Pixel crescent moon
    const moonX = 980;
    const moonY = 46;
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(moonX - 16, moonY - 12, 32, 24);
    ctx.fillRect(moonX - 12, moonY - 16, 24, 32);
    ctx.fillStyle = "#0b1128";
    ctx.fillRect(moonX - 6, moonY - 14, 22, 22);

    // 4. Far parallax city silhouette
    const farOffset = -Math.floor(camX * 0.12) % 320;
    for (let i = -1; i < GAME_WIDTH / 320 + 2; i++) {
      const fx = farOffset + i * 320;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(fx + 10, 102, 72, Z_MIN - 102);
      ctx.fillRect(fx + 95, 68, 88, Z_MIN - 68);
      ctx.fillRect(fx + 200, 90, 96, Z_MIN - 90);
      // Rooftop antenna
      ctx.fillStyle = "#475569";
      ctx.fillRect(fx + 138, 46, 4, 22);
      if (Math.floor(now / 500) % 2 === 0) {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(fx + 136, 42, 8, 6);
      }
    }

    // 5. Mid parallax arcade buildings with pixel windows & neon signs
    const midOffset = -Math.floor(camX * 0.28) % 440;
    for (let i = -1; i < GAME_WIDTH / 440 + 2; i++) {
      const bx = midOffset + i * 440;
      // Building A
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bx + 16, 98, 152, Z_MIN - 98);
      ctx.fillStyle = "#334155";
      ctx.fillRect(bx + 16, 98, 152, 6);
      // Pixel windows grid
      for (let wy = 114; wy < Z_MIN - 38; wy += 24) {
        for (let wx = bx + 32; wx < bx + 150; wx += 28) {
          const lit = ((wx + wy) % 3 !== 0);
          ctx.fillStyle = lit ? "#fbbf24" : "#0f172a";
          ctx.fillRect(wx, wy, 14, 14);
          if (lit) {
            ctx.fillStyle = "#fef08a";
            ctx.fillRect(wx + 2, wy + 2, 5, 5);
          }
        }
      }

      // Building B with glowing Neon Sign
      ctx.fillStyle = "#172033";
      ctx.fillRect(bx + 204, 72, 188, Z_MIN - 72);
      ctx.fillStyle = "#334155";
      ctx.fillRect(bx + 204, 72, 188, 6);

      const sign = signs[Math.abs(i) % signs.length];
      ctx.fillStyle = "#090d16";
      ctx.fillRect(bx + 226, 92, 144, 34);
      ctx.strokeStyle = sign.color;
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 226, 92, 144, 34);
      ctx.fillStyle = sign.color;
      ctx.font = "900 18px Microsoft JhengHei";
      ctx.textAlign = "center";
      ctx.fillText(sign.text, bx + 298, 116);
      ctx.textAlign = "left";

      // Storefront shutter at ground level
      ctx.fillStyle = "#334155";
      ctx.fillRect(bx + 222, Z_MIN - 64, 152, 38);
      ctx.fillStyle = "#1e293b";
      for (let sy = Z_MIN - 60; sy < Z_MIN - 28; sy += 8) {
        ctx.fillRect(bx + 226, sy, 144, 3);
      }
    }

    // 6. Pixel Streetlamps (scrolls at 1.0x ground speed)
    const lampOffset = -Math.floor(camX) % 260;
    for (let i = -1; i < GAME_WIDTH / 260 + 2; i++) {
      const lx = lampOffset + i * 260 + 80;
      // Warm pixel light cone
      ctx.fillStyle = "rgba(254, 240, 138, 0.08)";
      ctx.beginPath();
      ctx.moveTo(lx + 10, Z_MIN - 102);
      ctx.lineTo(lx - 42, Z_MIN);
      ctx.lineTo(lx + 62, Z_MIN);
      ctx.closePath();
      ctx.fill();

      // Pole
      ctx.fillStyle = "#475569";
      ctx.fillRect(lx, Z_MIN - 112, 6, 88);
      ctx.fillRect(lx - 2, Z_MIN - 32, 10, 8);
      ctx.fillRect(lx, Z_MIN - 112, 20, 5);
      // Glowing pixel bulb
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(lx + 12, Z_MIN - 107, 10, 7);
    }

    // 7. Sidewalk with pixel tiles + curb
    ctx.fillStyle = "#64748b";
    ctx.fillRect(0, Z_MIN - 26, GAME_WIDTH, 20);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, Z_MIN - 6, GAME_WIDTH, 6);
    const tileOffset = -Math.floor(camX) % 48;
    ctx.fillStyle = "#334155";
    for (let i = -1; i < GAME_WIDTH / 48 + 2; i++) {
      ctx.fillRect(tileOffset + i * 48, Z_MIN - 26, 3, 20);
    }

    // 8. Wide 3-lane 8-bit asphalt boulevard for spacious 6-player co-op
    const roadH = GAME_HEIGHT - Z_MIN;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, Z_MIN, GAME_WIDTH, roadH);
    // Subtle asphalt pixel grain lines
    ctx.fillStyle = "#172033";
    const grainOffset = -Math.floor(camX) % 90;
    for (let i = -1; i < GAME_WIDTH / 90 + 2; i++) {
      ctx.fillRect(grainOffset + i * 90 + 14, Z_MIN + 28, 14, 3);
      ctx.fillRect(grainOffset + i * 90 + 52, Z_MIN + Math.floor(roadH * 0.5), 16, 3);
      ctx.fillRect(grainOffset + i * 90 + 24, Z_MIN + roadH - 36, 14, 3);
    }

    // Two dashed lane dividers (top 1/3 & bottom 2/3) + bottom curb accent
    const dashOffset = -Math.floor(camX) % 72;
    const lane1Y = Z_MIN + Math.floor(roadH / 3);
    const lane2Y = Z_MIN + Math.floor((roadH * 2) / 3);
    ctx.fillStyle = "#facc15";
    for (let i = -1; i < GAME_WIDTH / 72 + 2; i++) {
      ctx.fillRect(dashOffset + i * 72, lane1Y - 2, 36, 5);
      ctx.fillRect(dashOffset + i * 72, lane2Y - 2, 36, 5);
    }
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, GAME_HEIGHT - 6, GAME_WIDTH, 6);
  }

  function drawPixelCrate(ctx, wx, wz, camX) {
    ctx.imageSmoothingEnabled = false;
    const sx = Math.round(wx - camX);
    const sp = SPRITES.crate;
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.fillRect(sx - 22, Math.round(wz - 4), 44, 8);
    ctx.drawImage(sp.right, Math.round(sx - sp.w / 2), Math.round(wz - sp.h + 2));
  }

  function drawPixelEnemy(ctx, wx, wz, e, camX, now) {
    ctx.imageSmoothingEnabled = false;
    const sx = Math.round(wx - camX);
    const isBoss = !!e.boss;
    const set = isBoss ? SPRITES.boss : SPRITES.enemy;
    let spriteObj;
    if (e.atk) {
      spriteObj = set.attack;
    } else {
      const frame = e.moving ? Math.floor(now / 150) % 2 : 0;
      spriteObj = set.walk[frame];
    }

    // Shadow
    const shW = isBoss ? 64 : 36;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(Math.round(sx - shW / 2), Math.round(wz - 5), shW, 10);

    if (e.stun && Math.floor(now / 50) % 2 === 0) return;

    const img = e.dir >= 0 ? spriteObj.right : spriteObj.left;
    const drawX = e.atk
      ? (e.dir >= 0 ? Math.round(sx - (isBoss ? 52 : 30)) : Math.round(sx - spriteObj.w + (isBoss ? 52 : 30)))
      : Math.round(sx - spriteObj.w / 2);
    const drawY = Math.round(wz - spriteObj.h + 4);
    ctx.drawImage(img, drawX, drawY);

    // Overhead pixel HP bar
    const barW = isBoss ? 84 : 40;
    const barY = drawY - 10;
    ctx.fillStyle = "#090d16";
    ctx.fillRect(sx - barW / 2 - 1, barY - 1, barW + 2, 8);
    ctx.fillStyle = isBoss ? "#c084fc" : "#ef4444";
    ctx.fillRect(sx - barW / 2, barY, Math.round(barW * Math.max(0, e.hp / e.maxHp)), 6);
  }

  function drawPixelPlayer(ctx, wx, wz, p, camX, now, isMe, faceImg) {
    ctx.imageSmoothingEnabled = false;
    const sx = Math.round(wx - camX);
    const heroSet = SPRITES.heroes[(p.slot - 1) % SPRITES.heroes.length];

    // Golden pixel highlight ring under YOUR character
    if (isMe) {
      const pulse = Math.floor(Math.sin(now / 140) * 3);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - 26 - pulse, Math.round(wz - 9), 52 + pulse * 2, 16);
    }

    // Pixel shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(sx - 20, Math.round(wz - 4), 40, 8);

    ctx.save();
    if (p.stun && Math.floor(now / 50) % 2 === 0) {
      ctx.globalAlpha = 0.3;
    }

    let spriteObj;
    if (p.state === "ko") {
      spriteObj = heroSet.ko;
      ctx.globalAlpha = 0.72;
    } else if (p.atk) {
      spriteObj = heroSet.attack;
    } else if (p.moving) {
      spriteObj = heroSet.walk[Math.floor(now / 120) % 2];
    } else {
      spriteObj = heroSet.idle[Math.floor(now / 320) % 2];
    }

    const img = p.dir >= 0 ? spriteObj.right : spriteObj.left;
    const drawX = p.atk
      ? (p.dir >= 0 ? Math.round(sx - 30) : Math.round(sx - spriteObj.w + 30))
      : Math.round(sx - spriteObj.w / 2);
    const drawY = Math.round(wz - spriteObj.h + 4);

    ctx.drawImage(img, drawX, drawY);

    // Optional uploaded student selfie composited into a crisp pixel hero frame over head
    if (faceImg && faceImg.complete && faceImg.naturalWidth > 0 && p.state !== "ko") {
      const headX = sx - 13;
      const headY = drawY + 6;
      ctx.fillStyle = "#0b0f19";
      ctx.fillRect(headX - 2, headY - 2, 30, 30);
      ctx.fillStyle = p.color;
      ctx.fillRect(headX - 1, headY - 1, 28, 28);
      ctx.drawImage(faceImg, headX + 1, headY + 1, 24, 24);
    }

    // Dizzy pixel stars when KO
    if (p.state === "ko") {
      const starAngle = now / 180;
      for (let i = 0; i < 3; i++) {
        const a = starAngle + (i * Math.PI * 2) / 3;
        const stx = Math.round(sx + Math.cos(a) * 18);
        const sty = Math.round(drawY - 4 + Math.sin(a) * 5);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(stx - 2, sty - 2, 5, 5);
      }
    }

    // Quiz shield aura
    if (p.quiz) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - 34, drawY - 4, 68, spriteObj.h + 4);
    }

    ctx.restore();

    // Clean nameplate + P-slot badge + pixel HP bar above head (zero overlap!)
    const topY = drawY - 10;
    ctx.textAlign = "center";
    ctx.font = "900 12px Microsoft JhengHei";
    const label = isMe ? `▼ P${p.slot} ${p.name}` : `P${p.slot} ${p.name}`;
    const tw = Math.max(58, ctx.measureText(label).width + 14);
    ctx.fillStyle = isMe ? "#facc15" : "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(Math.round(sx - tw / 2), topY - 22, Math.round(tw), 18);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(sx - tw / 2), topY - 22, Math.round(tw), 18);
    ctx.fillStyle = isMe ? "#0f172a" : "#ffffff";
    ctx.fillText(label, sx, topY - 9);

    // Pixel HP bar
    ctx.fillStyle = "#090d16";
    ctx.fillRect(sx - 22, topY - 1, 44, 7);
    ctx.fillStyle = p.hp > 2 ? "#22c55e" : "#ef4444";
    ctx.fillRect(sx - 21, topY, Math.round(42 * Math.max(0, p.hp / p.maxHp)), 5);

    if (p.quiz) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 12px Microsoft JhengHei";
      ctx.fillText("📖 答題護盾", sx, topY - 27);
    } else if (p.state === "ko") {
      ctx.fillStyle = "#f87171";
      ctx.font = "900 12px Microsoft JhengHei";
      ctx.fillText(`💫 復活 ${p.ko}s`, sx, topY - 27);
    }
    ctx.textAlign = "left";
  }

  window.PixelArt = {
    drawArcadeBackground,
    drawPixelCrate,
    drawPixelEnemy,
    drawPixelPlayer,
  };
})();
