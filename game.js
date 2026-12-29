(() => {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Logical grid dimensions
  const COLS = 16;
  const ROWS = 10;
  const TILE = 60; // 16 * 60 = 960, 10 * 60 = 600

  // Tile types
  const T = {
    WALL: '#',
    PILLAR: 'P',
    FLOOR: '.',
    PATH: '=',
    HAZARD: 'X',
    START: 'S',
    EXIT: 'E',
    MOSS: 'M',
    BROKEN: 'B',
    UNSTABLE: 'U',
  };

  // Three handcrafted ancient ruin layouts
  const LEVELS = [
    {
      name: 'Sunlit Courtyard',
      grid: [
        '################',
        '#S..=.P..X..=..#',
        '#.P.=...=..P=.M#',
        '#...=...=X..=..#',
        '#.X.P.=.===.=P.#',
        '#..=..=.X...=..#',
        '#M.=.P..=...=.E#',
        '#..=...X.P..=..#',
        '#..=..M.....=..#',
        '################',
      ],
    },
    {
      name: 'Hall of Broken Pillars',
      grid: [
        '################',
        '#S..P...X...P.E#',
        '#.=.=..P.=..=..#',
        '#.=X=.===.X.=P.#',
        '#.P.=..X..P.=..#',
        '#...=P.=..=.=..#',
        '#.M.=.===.=.X..#',
        '#.X.=..P..=..P.#',
        '#...=.....=...M#',
        '################',
      ],
    },
    {
      name: 'Sanctum of Echoes',
      grid: [
        '################',
        '#S.=..P.X..P...#',
        '#..=.X..=..=..M#',
        '#.P=.===.X.=P..#',
        '#..=..P..=.=.X.#',
        '#.X=.M...=.=...#',
        '#..=.===P=.=P..#',
        '#.P=..X..=.=..E#',
        '#..=.....=...M.#',
        '################',
      ],
    },
    {
      name: 'Sunken Aqueduct',
      grid: [
        '################',
        '#S.===.P.#.===.#',
        '#.P..X.=.#...=.#',
        '#.##.=.=.P.X.=.#',
        '#..=.=.===.=.=.#',
        '#.X=.P.X...=.P.#',
        '#..=.#.===.#.=.#',
        '#.M===.P.X.===E#',
        '#..P...#...M...#',
        '################',
      ],
    },
    {
      name: 'Shifting Gauntlet',
      grid: [
        '################',
        '#S.====.P.====.#',
        '#.P....=.#....=#',
        '#.##.X===X.X..=#',
        '#..=.P..X..P.=.#',
        '#.===.#.X.#.===#',
        '#.=..P..=..P..=#',
        '#.=.X..===..X.=#',
        '#.====.M.====.E#',
        '################',
      ],
    },
    {
      name: 'Collapsing Sanctum',
      grid: [
        '################',
        '#S.==.X.P..==.X#',
        '#.P=.===.X.=P.=#',
        '#..=..P..=.=.X=#',
        '#.X==.X.#.===.=#',
        '#...=.#..P..=.=#',
        '#.===.=.===.=.P#',
        '#.=X.P..X..===.#',
        '#.====.M.====.E#',
        '################',
      ],
    },
    {
      name: 'Three Paths',
      grid: [
        '################',
        '#S.==B==.==U==.#',
        '#.############.#',
        '#..#..P..P..#..#',
        '#..==.U==B.==.E#',
        '#.############.#',
        '#..=.===.===.=##',
        '#..=.M.===.M.=.#',
        '#..===========.#',
        '################',
      ],
    },
    {
      name: 'Divided Chambers',
      grid: [
        '################',
        '#S..=#..P..#..=#',
        '#.P.=#.===.#.P=#',
        '#..==..B.U.#..=#',
        '#..=.#..==.=..=#',
        '#.X=.#..P..#.X=#',
        '#..=.#.===..==.#',
        '#..==#..X..#.M.#',
        '#..M.#.====#..E#',
        '################',
      ],
    },
    {
      name: 'Hidden Vault',
      hiddenExit: true,
      grid: [
        '################',
        '#S..=.P..X..=.M#',
        '#.P.=...===.=..#',
        '#...==B..U..=P.#',
        '#.===..#..#.=..#',
        '#..X.=.====.=..#',
        '#.P..=.P..X.=..#',
        '#..===..==..=.E#',
        '#..M...B..U...##',
        '################',
      ],
      movers: [
        { r: 4, cMin: 5, cMax: 10, c: 5, dir: 1, speed: 2.2 },
        { r: 6, cMin: 3, cMax: 9, c: 9, dir: -1, speed: 2.6 },
      ],
    },
    {
      name: 'Grand Escape (Final)',
      grid: [
        '################',
        '#S.===.P.X.===.#',
        '#.P..=.B.#.=.=.#',
        '#..===.U...=.=.#',
        '#.X..=.===.=.P.#',
        '#.##.=.X...=.=.#',
        '#..=.P.===.=.X.#',
        '#..===..B..===E#',
        '#..M...U...M...#',
        '################',
      ],
      movers: [
        { r: 3, cMin: 4, cMax: 10, c: 4, dir: 1, speed: 2.8 },
        { r: 6, cMin: 3, cMax: 11, c: 11, dir: -1, speed: 3.1 },
      ],
    },
    {
      name: 'Grand Ancient Temple',
      grid: [
        '################',
        '#S.=.#..P.X.#.=#',
        '#.P=.#.===.=#.=#',
        '#..=.B..X..U=.=#',
        '#.===.#.===.#.P#',
        '#..X.=#.P..B#..#',
        '#.P.===.U.===.=#',
        '#.##..=.#..X..=#',
        '#..====.M.====E#',
        '################',
      ],
      movers: [
        { r: 3, cMin: 6, cMax: 10, c: 6, dir: 1, speed: 2.7 },
        { r: 8, cMin: 3, cMax: 11, c: 11, dir: -1, speed: 3.0 },
      ],
    },
    {
      name: 'Final Passage',
      grid: [
        '################',
        '#S.==.X.B.==.X.#',
        '#.P.=.#.#.=.P.=#',
        '#..==.U.X.==.=.#',
        '#.===.===.===.=#',
        '#..X.P..B..P.X.#',
        '#.=.===.U.===.=#',
        '#.=.#..X.X..#.=#',
        '#..====.M.====E#',
        '################',
      ],
      movers: [
        { r: 4, cMin: 2, cMax: 12, c: 2, dir: 1, speed: 3.2 },
        { r: 8, cMin: 3, cMax: 11, c: 11, dir: -1, speed: 3.4 },
      ],
    },
  ];

  // DOM refs
  const levelTitleEl = document.getElementById('level-title');
  const routeStatusEl = document.getElementById('route-status');
  const routeLabelEl = document.getElementById('route-label');
  const safeCountEl = document.getElementById('safe-count');
  const hazardCountEl = document.getElementById('hazard-count');
  const toastEl = document.getElementById('status-toast');
  const startOverlay = document.getElementById('start-overlay');
  const winOverlay = document.getElementById('win-overlay');
  const winTitleEl = document.getElementById('win-title');
  const winSummaryEl = document.getElementById('win-summary');
  const winScoreEl = document.getElementById('win-score');
  const winPhasesEl = document.getElementById('win-phases');
  const winTimeEl = document.getElementById('win-time');
  const muteBtn = document.getElementById('mute-btn');
  const collapseTimerEl = document.getElementById('collapse-timer');
  const timerPillEl = document.getElementById('timer-pill');
  const scoreCountEl = document.getElementById('score-count');
  const mapPctEl = document.getElementById('map-pct');
  const selectedReadoutEl = document.getElementById('selected-readout');
  const toolButtons = document.querySelectorAll('.tool-btn[data-tool]');
  const applyBtn = document.getElementById('apply-btn');
  const scanBtn = document.getElementById('scan-btn');

  // Audio helper (Web Audio API)
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (!audioCtx && typeof AudioContext !== 'undefined') {
      audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, slideTo = null) {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // Deterministic pseudo-random per tile for procedural stone cracks/moss
  function tileHash(c, r, seed = 1) {
    const x = Math.sin(c * 127.1 + r * 311.7 + seed * 74.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Game state
  let levelIndex = 0;
  let grid = [];
  let startCell = { c: 1, r: 1 };
  let exitCell = { c: 14, r: 6 };
  let safeMarks = new Set();     // "c,r"
  let hazardMarks = new Set();   // "c,r"
  let revealed = new Set();      // "c,r"
  let connectedPath = [];        // array of {c,r} when linked
  let routeLinked = false;
  let gameStarted = false;
  let levelWon = false;
  let levelStartTime = 0;
  let toastTimer = 0;
  let pulses = [];               // expanding scan rings
  let particles = [];            // dust motes & chalk sparks
  let fallingZones = [];         // { c, r, timer, period, warningTime, impactTime, impacted }
  let movingObstacles = [];      // { r, cMin, cMax, c, dir, speed }
  let exitDiscovered = true;
  let hitFlash = 0;
  let hazardShiftTimer = 10;     // seconds until next hazard shift
  let collapseTimeLeft = 90;     // seconds before ruins collapse
  let score = 0;

  const player = {
    x: 90,
    y: 90,
    radius: 15,
    speed: 195,
    facing: 0,
    stepPhase: 0,
    moving: false,
  };

  const keys = new Set();
  const hoverCell = { c: -1, r: -1 };
  const selectedCell = { c: -1, r: -1 };
  let activeTool = 'safe'; // 'safe' | 'hazard' | 'erase'

  function setActiveTool(tool) {
    activeTool = tool;
    toolButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === tool);
    });
    const labels = { safe: 'Safe Route', hazard: 'Hazard Flag', erase: 'Erase Mark' };
    showToast(`Tool: ${labels[tool]}`);
  }

  function tileLabel(t) {
    if (t === T.PATH) return 'Stone Path';
    if (t === T.START) return 'Entry Arch';
    if (t === T.EXIT) return 'Exit Gate';
    if (t === T.MOSS) return 'Mossy Floor';
    if (t === T.BROKEN) return 'Broken Floor';
    if (t === T.UNSTABLE) return 'Unstable Platform';
    if (t === T.HAZARD) return 'Floor Tile';
    return 'Ruins Floor';
  }

  function updateSelectedReadout() {
    if (!inBounds(selectedCell.c, selectedCell.r) || isSolid(selectedCell.c, selectedCell.r)) {
      selectedReadoutEl.textContent = 'Tile: —';
      return;
    }
    const k = keyOf(selectedCell.c, selectedCell.r);
    const t = tileAt(selectedCell.c, selectedCell.r);
    let mark = 'Unmarked';
    if (safeMarks.has(k)) mark = 'Safe ◆';
    else if (hazardMarks.has(k)) mark = 'Hazard ▲';
    else if (t === T.HAZARD && revealed.has(k)) mark = 'Trap !';
    selectedReadoutEl.textContent = `Tile (${selectedCell.c},${selectedCell.r}) · ${tileLabel(t)} · ${mark}`;
  }

  function selectCell(c, r) {
    if (!inBounds(c, r) || isSolid(c, r)) return false;
    selectedCell.c = c;
    selectedCell.r = r;
    updateSelectedReadout();
    return true;
  }

  function eraseMark(c, r) {
    if (!gameStarted || levelWon || !inBounds(c, r)) return;
    const k = keyOf(c, r);
    if (safeMarks.delete(k) || hazardMarks.delete(k)) {
      playTone(280, 0.08, 'sine', 0.05, 190);
      showToast('Tile mark cleared.');
      checkRouteConnection();
      updateHUD();
    }
  }

  function applyActiveTool(c, r) {
    if (!inBounds(c, r) || isSolid(c, r)) {
      showToast('Select a floor tile to mark.');
      return;
    }
    selectCell(c, r);
    if (activeTool === 'safe') toggleSafeMark(c, r);
    else if (activeTool === 'hazard') toggleHazardMark(c, r);
    else eraseMark(c, r);
    updateSelectedReadout();
  }

  // Ambient dust motes
  const motes = Array.from({ length: 34 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: 6 + Math.random() * 10,
    vy: -4 + Math.random() * 8,
    size: 1.2 + Math.random() * 2,
    alpha: 0.18 + Math.random() * 0.35,
  }));

  // Small falling pebbles & dust streams for the unstable ruins atmosphere
  const pebbles = Array.from({ length: 18 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vy: 140 + Math.random() * 160,
    size: 1.8 + Math.random() * 2.6,
    alpha: 0.35 + Math.random() * 0.4,
  }));

  function keyOf(c, r) {
    return `${c},${r}`;
  }

  function inBounds(c, r) {
    return c >= 0 && c < COLS && r >= 0 && r < ROWS;
  }

  function tileAt(c, r) {
    if (!inBounds(c, r)) return T.WALL;
    return grid[r][c];
  }

  function isSolid(c, r) {
    const t = tileAt(c, r);
    return t === T.WALL || t === T.PILLAR;
  }

  function showToast(msg, duration = 2.4) {
    toastEl.textContent = msg;
    toastTimer = duration;
  }

  function loadLevel(idx) {
    levelIndex = idx % LEVELS.length;
    const lvl = LEVELS[levelIndex];
    grid = lvl.grid.map((row) => row.split(''));
    safeMarks.clear();
    hazardMarks.clear();
    revealed.clear();
    connectedPath = [];
    routeLinked = false;
    levelWon = false;
    pulses = [];
    particles = [];
    fallingZones = [];
    movingObstacles = (lvl.movers || []).map((m) => ({ ...m }));
    exitDiscovered = !lvl.hiddenExit;
    hitFlash = 0;
    hazardShiftTimer = levelIndex === LEVELS.length - 1 ? 6 : 10;
    collapseTimeLeft = Math.max(60, 95 - levelIndex * 5);
    updateTimerDisplay();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === T.START) startCell = { c, r };
        if (grid[r][c] === T.EXIT) exitCell = { c, r };
      }
    }

    // Place falling stone hazard zones on select non-critical floor tiles
    const candidates = [];
    for (let r = 1; r < ROWS - 1; r++) {
      for (let c = 2; c < COLS - 2; c++) {
        const t = grid[r][c];
        if ((t === T.FLOOR || t === T.PATH) && tileHash(c, r, 19 + idx) > 0.78) {
          candidates.push({ c, r });
        }
      }
    }
    const maxZones = Math.min(4 + idx, candidates.length);
    for (let i = 0; i < maxZones; i++) {
      const z = candidates[i];
      const period = 4.6 + (i % 3) * 0.9;
      fallingZones.push({
        c: z.c,
        r: z.r,
        period,
        warningTime: 1.8,
        impactTime: 0.45,
        timer: (i * 1.35) % period,
        impacted: false,
      });
    }

    player.x = startCell.c * TILE + TILE / 2;
    player.y = startCell.r * TILE + TILE / 2;
    player.facing = 0;

    // Reveal immediately around Start (and Exit unless it's a hidden exit)
    revealAround(startCell.c, startCell.r, 2);
    if (exitDiscovered) {
      revealAround(exitCell.c, exitCell.r, 1);
    }

    levelTitleEl.textContent = `${levelIndex + 1}. ${lvl.name}`;
    levelStartTime = performance.now();
    selectedCell.c = startCell.c;
    selectedCell.r = startCell.r;
    updateHUD();
    updateSelectedReadout();
    showToast('Press Space to scan nearby hazards, then mark a safe route.');
  }

  function revealAround(cc, rr, radius) {
    for (let r = rr - radius; r <= rr + radius; r++) {
      for (let c = cc - radius; c <= cc + radius; c++) {
        if (inBounds(c, r)) {
          if (Math.hypot(c - cc, r - rr) <= radius + 0.35) {
            revealed.add(keyOf(c, r));
          }
        }
      }
    }
  }

  function triggerPulse() {
    if (!gameStarted || levelWon) return;
    const pc = Math.floor(player.x / TILE);
    const pr = Math.floor(player.y / TILE);
    pulses.push({ x: player.x, y: player.y, r: 10, maxR: TILE * 3.4, alpha: 0.9 });
    revealAround(pc, pr, 3);
    playTone(520, 0.28, 'sine', 0.08, 260);
    showToast('Survey pulse revealed nearby stones.');
  }

  function spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 68;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        size: 2 + Math.random() * 2.5,
        color,
      });
    }
  }

  function toggleSafeMark(c, r) {
    if (!gameStarted || levelWon || !inBounds(c, r)) return;
    if (isSolid(c, r)) {
      showToast('Cannot mark a wall or pillar.');
      return;
    }
    const t = tileAt(c, r);
    const k = keyOf(c, r);

    // Reveal the tile when interacting
    revealed.add(k);

    if (t === T.HAZARD) {
      hazardMarks.add(k);
      safeMarks.delete(k);
      hitFlash = 0.25;
      playTone(150, 0.22, 'sawtooth', 0.07, 95);
      spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, '#e26d5a', 12);
      showToast('Trap detected! Auto-flagged as hazard.');
      updateHUD();
      return;
    }

    if (safeMarks.has(k)) {
      safeMarks.delete(k);
      playTone(300, 0.08, 'triangle', 0.05, 240);
    } else {
      safeMarks.add(k);
      hazardMarks.delete(k);
      score += 10;
      playTone(587, 0.14, 'triangle', 0.07, 740);
      spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, '#7bc49d', 10);
    }

    checkRouteConnection();
    updateHUD();
  }

  function toggleHazardMark(c, r) {
    if (!gameStarted || levelWon || !inBounds(c, r)) return;
    if (isSolid(c, r)) return;
    const k = keyOf(c, r);
    revealed.add(k);

    if (hazardMarks.has(k)) {
      hazardMarks.delete(k);
      playTone(260, 0.08, 'sine', 0.04);
    } else {
      hazardMarks.add(k);
      safeMarks.delete(k);
      if (tileAt(c, r) === T.HAZARD) score += 25; // bonus for accurate hazard flagging
      playTone(220, 0.16, 'square', 0.045, 160);
      spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, '#e26d5a', 8);
    }
    checkRouteConnection();
    updateHUD();
  }

  // BFS from Start to Exit across Start, Exit, and player-marked Safe tiles
  function checkRouteConnection() {
    const startKey = keyOf(startCell.c, startCell.r);
    const exitKey = keyOf(exitCell.c, exitCell.r);
    const queue = [{ c: startCell.c, r: startCell.r }];
    const parent = new Map();
    parent.set(startKey, null);

    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
    ];

    let found = false;
    while (queue.length > 0) {
      const cur = queue.shift();
      const ck = keyOf(cur.c, cur.r);
      if (ck === exitKey) {
        found = true;
        break;
      }
      for (const [dc, dr] of dirs) {
        const nc = cur.c + dc;
        const nr = cur.r + dr;
        if (!inBounds(nc, nr) || isSolid(nc, nr)) continue;
        const nk = keyOf(nc, nr);
        if (parent.has(nk)) continue;
        if (nk === exitKey || nk === startKey || safeMarks.has(nk)) {
          parent.set(nk, cur);
          queue.push({ c: nc, r: nr });
        }
      }
    }

    const wasLinked = routeLinked;
    routeLinked = found;
    connectedPath = [];
    if (found) {
      let node = { c: exitCell.c, r: exitCell.r };
      while (node) {
        connectedPath.push(node);
        node = parent.get(keyOf(node.c, node.r));
      }
      connectedPath.reverse();
      if (!wasLinked) {
        playTone(440, 0.14, 'triangle', 0.08);
        setTimeout(() => playTone(554, 0.14, 'triangle', 0.08), 90);
        setTimeout(() => playTone(659, 0.28, 'triangle', 0.09), 180);
        showToast('Safe route connected! Walk to the Exit Gate.');
      }
    }
  }

  function shiftHazards() {
    const hazards = [];
    const safeCandidates = [];
    for (let r = 1; r < ROWS - 1; r++) {
      for (let c = 2; c < COLS - 2; c++) {
        const t = grid[r][c];
        const k = keyOf(c, r);
        if (t === T.HAZARD) hazards.push({ c, r });
        else if (t === T.FLOOR || t === T.PATH || t === T.MOSS) {
          // Prefer non-player position
          const pc = Math.floor(player.x / TILE);
          const pr = Math.floor(player.y / TILE);
          if (!(c === pc && r === pr)) safeCandidates.push({ c, r, marked: safeMarks.has(k) });
        }
      }
    }
    if (hazards.length === 0 || safeCandidates.length === 0) return;

    const oldH = hazards[Math.floor(Math.random() * hazards.length)];
    const newH = safeCandidates[Math.floor(Math.random() * safeCandidates.length)];

    // Revert old hazard to safe floor
    grid[oldH.r][oldH.c] = T.FLOOR;
    hazardMarks.delete(keyOf(oldH.c, oldH.r));

    // Convert safe tile to dangerous hazard
    grid[newH.r][newH.c] = T.HAZARD;
    const nk = keyOf(newH.c, newH.r);
    revealed.add(nk);
    pulses.push({
      x: newH.c * TILE + TILE / 2,
      y: newH.r * TILE + TILE / 2,
      r: 8,
      maxR: TILE * 1.4,
      alpha: 0.9,
    });

    if (safeMarks.has(nk)) {
      safeMarks.delete(nk);
      hazardMarks.add(nk);
      hitFlash = 0.28;
      playTone(170, 0.24, 'sawtooth', 0.07, 100);
      showToast('Hazards shifted! A marked safe tile turned dangerous — reroute!');
    } else {
      playTone(260, 0.14, 'triangle', 0.05, 190);
      showToast('Ruins shifted! A hazard moved to a new tile.');
    }

    // Expand danger zone to an adjacent safe floor tile as well
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const expandCandidates = [];
    for (const h of hazards) {
      for (const [dc, dr] of dirs) {
        const nc = h.c + dc;
        const nr = h.r + dr;
        const nt = tileAt(nc, nr);
        if (inBounds(nc, nr) && (nt === T.FLOOR || nt === T.PATH || nt === T.MOSS)) {
          expandCandidates.push({ c: nc, r: nr });
        }
      }
    }
    if (expandCandidates.length > 0 && hazards.length < 18) {
      const ex = expandCandidates[Math.floor(Math.random() * expandCandidates.length)];
      grid[ex.r][ex.c] = T.HAZARD;
      const ek = keyOf(ex.c, ex.r);
      revealed.add(ek);
      if (safeMarks.has(ek)) {
        safeMarks.delete(ek);
        hazardMarks.add(ek);
        showToast('Danger zone expanded over your route! Update your path!');
      }
    }

    checkRouteConnection();
    updateHUD();
    updateSelectedReadout();
  }

  function updateTimerDisplay() {
    const secs = Math.max(0, Math.ceil(collapseTimeLeft));
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    collapseTimerEl.textContent = `${m}:${s}`;
    timerPillEl.classList.toggle('urgent', secs <= 25 && secs > 10);
    timerPillEl.classList.toggle('critical', secs <= 10);
  }

  function updateHUD() {
    safeCountEl.textContent = String(safeMarks.size);
    hazardCountEl.textContent = String(hazardMarks.size);
    scoreCountEl.textContent = String(score);
    let walkable = 0;
    let seen = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!isSolid(c, r)) {
          walkable++;
          if (revealed.has(keyOf(c, r))) seen++;
        }
      }
    }
    mapPctEl.textContent = walkable > 0 ? `${Math.round((seen / walkable) * 100)}%` : '0%';
    const dot = routeStatusEl.querySelector('.dot');
    if (routeLinked) {
      dot.classList.add('linked');
      routeLabelEl.textContent = 'Route: Linked ✓';
    } else {
      dot.classList.remove('linked');
      routeLabelEl.textContent = 'Route: Unlinked';
    }
  }

  function movePlayer(dt) {
    let dx = 0;
    let dy = 0;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;

    player.moving = dx !== 0 || dy !== 0;
    if (!player.moving) return;

    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    player.facing = Math.atan2(dy, dx);
    player.stepPhase += dt * 11;

    const nx = player.x + dx * player.speed * dt;
    const ny = player.y + dy * player.speed * dt;

    let blockedByHazard = false;
    if (!collides(nx, player.y, player.radius)) {
      player.x = nx;
    } else if (collidesHazard(nx, player.y, player.radius)) {
      blockedByHazard = true;
    }

    if (!collides(player.x, ny, player.radius)) {
      player.y = ny;
    } else if (collidesHazard(player.x, ny, player.radius)) {
      blockedByHazard = true;
    }

    if (blockedByHazard && hitFlash <= 0) {
      hitFlash = 0.22;
      playTone(135, 0.16, 'sawtooth', 0.06, 85);
      showToast('Blocked! Dangerous tile — stay on the safe route.');
    }

    // Auto-reveal adjacent tiles as player explores
    const pc = Math.floor(player.x / TILE);
    const pr = Math.floor(player.y / TILE);
    revealAround(pc, pr, 1);

    // Check Exit Gate
    if (pc === exitCell.c && pr === exitCell.r) {
      if (routeLinked) {
        triggerWin();
      } else {
        showToast('Connect a continuous safe route from Entry to Exit first!');
      }
    }
  }

  function isBlocked(c, r) {
    const t = tileAt(c, r);
    return t === T.WALL || t === T.PILLAR || t === T.HAZARD || t === T.BROKEN || t === T.UNSTABLE;
  }

  function collidesHazard(x, y, rad) {
    const pts = [
      [x - rad, y - rad],
      [x + rad, y - rad],
      [x - rad, y + rad],
      [x + rad, y + rad],
    ];
    for (const [px, py] of pts) {
      if (tileAt(Math.floor(px / TILE), Math.floor(py / TILE)) === T.HAZARD) return true;
    }
    return false;
  }

  function collides(x, y, rad) {
    const pts = [
      [x - rad, y - rad],
      [x + rad, y - rad],
      [x - rad, y + rad],
      [x + rad, y + rad],
    ];
    for (const [px, py] of pts) {
      const c = Math.floor(px / TILE);
      const r = Math.floor(py / TILE);
      if (isBlocked(c, r)) return true;
    }
    return false;
  }

  function triggerWin() {
    levelWon = true;
    const elapsed = Math.max(1, Math.round((performance.now() - levelStartTime) / 1000));
    winSafeEl.textContent = String(safeMarks.size);
    winHazardsEl.textContent = String(hazardMarks.size);
    winTimeEl.textContent = `${elapsed}s`;

    const isLast = levelIndex === LEVELS.length - 1;
    const nextNum = levelIndex + 2;
    winTitleEl.textContent = isLast
      ? 'Grand Escape Complete!'
      : `Level ${nextNum} Unlocked!`;
    // Award speed & accuracy bonus on escape
    const speedBonus = Math.max(0, Math.ceil(collapseTimeLeft)) * 10;
    const accuracyBonus = routeLinked ? 150 : 0;
    score += speedBonus + accuracyBonus;
    updateHUD();

    winScoreEl.textContent = String(score);
    winPhasesEl.textContent = `${levelIndex + 1}/${LEVELS.length}`;
    winTimeEl.textContent = `${elapsed}s`;

    // Celebratory golden particle burst animation
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    spawnBurst(cx, cy, '#e6be6c', 32);
    spawnBurst(cx - 140, cy - 60, '#7bc49d', 24);
    spawnBurst(cx + 140, cy - 60, '#f59e0b', 24);

    winSummaryEl.textContent = isLast
      ? `You escaped all ruins! +${speedBonus} speed & +${accuracyBonus} route bonus (Total: ${score} pts).`
      : `Escaped ${LEVELS[levelIndex].name} with ${Math.ceil(collapseTimeLeft)}s left! +${speedBonus + accuracyBonus} bonus pts.`;
    document.getElementById('next-btn').textContent = isLast
      ? 'Play Again'
      : `Play Level ${nextNum} →`;
    winOverlay.classList.remove('hidden');

    playTone(523, 0.16, 'triangle', 0.09);
    setTimeout(() => playTone(659, 0.16, 'triangle', 0.09), 110);
    setTimeout(() => playTone(784, 0.35, 'triangle', 0.1), 220);
  }

  // Rendering helpers
  function drawFloorTile(c, r, t) {
    const x = c * TILE;
    const y = r * TILE;
    const h = tileHash(c, r, 1);

    // Base weathered sandstone / mossy earth
    if (t === T.PATH || t === T.START || t === T.EXIT) {
      ctx.fillStyle = h > 0.5 ? '#5c5242' : '#554b3c';
    } else if (t === T.MOSS) {
      ctx.fillStyle = '#3c4534';
    } else {
      ctx.fillStyle = h > 0.5 ? '#433c32' : '#3d362d';
    }
    ctx.fillRect(x, y, TILE, TILE);

    // Subtle stone flagstone bevel
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);

    if (t === T.PATH) {
      // Carved worn cobble slabs
      ctx.fillStyle = 'rgba(235, 214, 174, 0.09)';
      ctx.fillRect(x + 6, y + 6, TILE - 12, TILE - 12);
      ctx.strokeStyle = 'rgba(235, 214, 174, 0.14)';
      ctx.strokeRect(x + 8, y + 8, TILE - 16, TILE - 16);
    }

    // Cracks
    if (h > 0.62) {
      ctx.strokeStyle = 'rgba(18, 15, 11, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 12 + h * 10, y + 8);
      ctx.lineTo(x + 28, y + 26);
      ctx.lineTo(x + 36 + h * 8, y + 48);
      ctx.stroke();
    }

    // Moss tufts
    if (t === T.MOSS || h < 0.2) {
      ctx.fillStyle = t === T.MOSS ? 'rgba(92, 134, 78, 0.72)' : 'rgba(84, 118, 70, 0.35)';
      ctx.beginPath();
      ctx.arc(x + 14 + h * 26, y + 14 + tileHash(c, r, 3) * 28, t === T.MOSS ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWall(c, r) {
    const x = c * TILE;
    const y = r * TILE;
    const h = tileHash(c, r, 7);

    // Shadow cast onto south tile
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(x, y + TILE - 4, TILE, 10);

    // Wall top & stone front face (2.5D)
    ctx.fillStyle = '#2d2720';
    ctx.fillRect(x, y, TILE, TILE);

    ctx.fillStyle = h > 0.45 ? '#6e6250' : '#655949';
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 14);

    ctx.fillStyle = '#473e33';
    ctx.fillRect(x + 2, y + TILE - 12, TILE - 4, 10);

    // Masonry lines
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 24);
    ctx.lineTo(x + TILE - 2, y + 24);
    ctx.moveTo(x + TILE / 2, y + 2);
    ctx.lineTo(x + TILE / 2, y + 24);
    ctx.stroke();

    // Occasional creeping moss
    if (h > 0.66) {
      ctx.fillStyle = 'rgba(88, 126, 72, 0.55)';
      ctx.beginPath();
      ctx.arc(x + 14, y + 10, 6, 0, Math.PI * 2);
      ctx.arc(x + 22, y + 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBrokenPillar(c, r) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    const h = tileHash(c, r, 11);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + 6, cy + 12, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Plinth base
    ctx.fillStyle = '#4e4538';
    ctx.fillRect(cx - 21, cy - 12, 42, 30);
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.65)';
    ctx.strokeRect(cx - 21, cy - 12, 42, 30);

    // Cylindrical column drum
    ctx.fillStyle = '#7b6f5b';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 17, 0, Math.PI * 2);
    ctx.fill();

    // Fractured top edge
    ctx.fillStyle = '#9b8d75';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 5, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3b3328';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 6);
    ctx.lineTo(cx + 1, cy - 2);
    ctx.lineTo(cx + 8, cy - 11);
    ctx.stroke();

    // Rubble chips
    ctx.fillStyle = '#6f6351';
    ctx.beginPath();
    ctx.arc(cx + (h > 0.5 ? 20 : -20), cy + 16, 5, 0, Math.PI * 2);
    ctx.arc(cx + (h > 0.5 ? 12 : -13), cy + 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStartArch(c, r) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    ctx.save();
    ctx.strokeStyle = '#e6be6c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230, 190, 108, 0.16)';
    ctx.fill();
    ctx.fillStyle = '#e6be6c';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START', cx, cy);
    ctx.restore();
  }

  function drawExitGate(c, r, time) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    const glow = 0.55 + Math.sin(time * 3.5) * 0.25;

    // Aura
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
    if (routeLinked) {
      grad.addColorStop(0, `rgba(123, 196, 157, ${glow})`);
      grad.addColorStop(1, 'rgba(123, 196, 157, 0)');
    } else {
      grad.addColorStop(0, `rgba(230, 190, 108, ${glow * 0.5})`);
      grad.addColorStop(1, 'rgba(230, 190, 108, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();

    // Stone gate frame
    ctx.strokeStyle = routeLinked ? '#7bc49d' : '#c9a45a';
    ctx.lineWidth = 5;
    ctx.strokeRect(cx - 21, cy - 22, 42, 44);

    // Inner rune arch
    ctx.fillStyle = routeLinked ? 'rgba(123, 196, 157, 0.28)' : 'rgba(28, 22, 16, 0.72)';
    ctx.fillRect(cx - 17, cy - 18, 34, 36);

    ctx.fillStyle = routeLinked ? '#c8f5dc' : '#e6be6c';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(routeLinked ? 'OPEN' : 'GATE', cx, cy);
  }

  function drawHazardHint(c, r, isMarked) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    ctx.save();
    ctx.fillStyle = isMarked ? 'rgba(226, 109, 90, 0.28)' : 'rgba(226, 109, 90, 0.12)';
    ctx.fillRect(c * TILE + 5, r * TILE + 5, TILE - 10, TILE - 10);

    // Warning triangle glyph
    ctx.strokeStyle = '#e26d5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy + 10);
    ctx.lineTo(cx - 12, cy + 10);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#e26d5a';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, cy + 3);
    ctx.restore();
  }

  function drawSafeMark(c, r) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(123, 196, 157, 0.16)';
    ctx.fillRect(c * TILE + 6, r * TILE + 6, TILE - 12, TILE - 12);

    // Diamond waymarker
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#7bc49d';
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeStyle = '#18241d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();
  }

  function drawPartialConnections() {
    const startKey = keyOf(startCell.c, startCell.r);
    const exitKey = keyOf(exitCell.c, exitCell.r);
    const isRouteNode = (c, r) => {
      if (!inBounds(c, r) || isSolid(c, r)) return false;
      const k = keyOf(c, r);
      return k === startKey || k === exitKey || safeMarks.has(k);
    };

    ctx.save();
    ctx.strokeStyle = routeLinked ? 'rgba(123, 196, 157, 0.45)' : 'rgba(123, 196, 157, 0.72)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!isRouteNode(c, r)) continue;
        const x1 = c * TILE + TILE / 2;
        const y1 = r * TILE + TILE / 2;
        // Connect right and down neighbors to avoid drawing duplicates
        if (isRouteNode(c + 1, r)) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + TILE, y1);
          ctx.stroke();
        }
        if (isRouteNode(c, r + 1)) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1, y1 + TILE);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawConnectedTrail(time) {
    if (connectedPath.length < 2) return;
    ctx.save();
    ctx.strokeStyle = '#e6be6c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -time * 28;
    ctx.shadowColor = 'rgba(230, 190, 108, 0.8)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    connectedPath.forEach((p, i) => {
      const px = p.c * TILE + TILE / 2;
      const py = p.r * TILE + TILE / 2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayer(time) {
    const bob = player.moving ? Math.sin(player.stepPhase) * 2.2 : Math.sin(time * 2.5) * 0.8;
    const x = player.x;
    const y = player.y + bob;

    // Lantern glow
    const grad = ctx.createRadialGradient(x, y, 6, x, y, 125);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.26)');
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 125, 0, Math.PI * 2);
    ctx.fill();

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, player.y + 13, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cloak body
    ctx.fillStyle = '#3b6b63';
    ctx.beginPath();
    ctx.arc(x, y + 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b312d';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Satchel strap
    ctx.fillStyle = '#d4a355';
    ctx.beginPath();
    ctx.arc(x + Math.cos(player.facing) * 9, y + Math.sin(player.facing) * 9, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Explorer hat / head
    ctx.fillStyle = '#f2dfc2';
    ctx.beginPath();
    ctx.arc(x, y - 5, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7e5530';
    ctx.beginPath();
    ctx.ellipse(x, y - 7, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function render(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Continuous subtle screen shake for the unstable ruins environment
    const shakeAmp = gameStarted && !levelWon ? 1.6 + Math.min(2.2, levelIndex * 0.35) : 0.7;
    const shakeX = Math.sin(time * 29) * shakeAmp * 0.6 + Math.cos(time * 43) * shakeAmp * 0.4;
    const shakeY = Math.cos(time * 31) * shakeAmp * 0.6 + Math.sin(time * 37) * shakeAmp * 0.4;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Floor layer
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        if (t !== T.WALL) {
          drawFloorTile(c, r, t);
        }
      }
    }

    // Base safe (green) vs dangerous (red) indicator on every walkable floor tile
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        if (t === T.WALL || t === T.PILLAR) continue;
        const x = c * TILE;
        const y = r * TILE;
        if (t === T.BROKEN) {
          // Broken floor chasm with jagged cracks
          ctx.fillStyle = '#181410';
          ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 8, y + 8);
          ctx.lineTo(x + 26, y + 24);
          ctx.lineTo(x + 18, y + 48);
          ctx.moveTo(x + 34, y + 12);
          ctx.lineTo(x + 46, y + 36);
          ctx.stroke();
        } else if (t === T.UNSTABLE) {
          // Unstable wobbling stone platform with amber cracks
          const sway = Math.sin(time * 8 + c + r) * 1.6;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
          ctx.fillRect(x + 5 + sway, y + 5, TILE - 10, TILE - 10);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.strokeRect(x + 6 + sway, y + 6, TILE - 12, TILE - 12);
          ctx.setLineDash([]);
        } else if (t === T.HAZARD) {
          if (revealed.has(keyOf(c, r)) || hazardMarks.has(keyOf(c, r))) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
            ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
            drawHazardHint(c, r, hazardMarks.has(keyOf(c, r)));
          } else {
            // Subtle hairline crack hints that a hidden trap may be beneath
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 14, y + 18);
            ctx.lineTo(x + 30, y + 30);
            ctx.lineTo(x + 44, y + 24);
            ctx.stroke();
          }
        } else if (t !== T.START && t !== T.EXIT) {
          // Subtle green safe-tile indicator
          ctx.fillStyle = 'rgba(46, 204, 113, 0.08)';
          ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
          ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
          ctx.beginPath();
          ctx.arc(x + 11, y + 11, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Hover highlight
    if (gameStarted && !levelWon && inBounds(hoverCell.c, hoverCell.r) && !isSolid(hoverCell.c, hoverCell.r)) {
      ctx.strokeStyle = 'rgba(230, 190, 108, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(hoverCell.c * TILE + 3, hoverCell.r * TILE + 3, TILE - 6, TILE - 6);
    }

    // Selected floor tile reticle
    if (gameStarted && !levelWon && inBounds(selectedCell.c, selectedCell.r) && !isSolid(selectedCell.c, selectedCell.r)) {
      const sx = selectedCell.c * TILE + 2;
      const sy = selectedCell.r * TILE + 2;
      const sw = TILE - 4;
      const corner = 11;
      ctx.save();
      ctx.strokeStyle = activeTool === 'hazard' ? '#e26d5a' : activeTool === 'erase' ? '#d8cfc0' : '#7bc49d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      // 4 crisp corner brackets
      ctx.moveTo(sx, sy + corner); ctx.lineTo(sx, sy); ctx.lineTo(sx + corner, sy);
      ctx.moveTo(sx + sw - corner, sy); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + corner);
      ctx.moveTo(sx + sw, sy + sw - corner); ctx.lineTo(sx + sw, sy + sw); ctx.lineTo(sx + sw - corner, sy + sw);
      ctx.moveTo(sx + corner, sy + sw); ctx.lineTo(sx, sy + sw); ctx.lineTo(sx, sy + sw - corner);
      ctx.stroke();
      ctx.restore();
    }

    // Revealed hazards, safe marks, start/exit
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        const k = keyOf(c, r);
        if (t === T.START) drawStartArch(c, r);
        if (t === T.EXIT) {
          if (exitDiscovered) {
            drawExitGate(c, r, time);
          } else {
            // Subtle shimmer hinting that a hidden exit lies here
            ctx.fillStyle = `rgba(230, 190, 108, ${0.12 + Math.sin(time * 4) * 0.06})`;
            ctx.fillRect(c * TILE + 8, r * TILE + 8, TILE - 16, TILE - 16);
          }
        }
        if (safeMarks.has(k)) drawSafeMark(c, r);
        if (hazardMarks.has(k)) {
          drawHazardHint(c, r, true);
        } else if (t === T.HAZARD && revealed.has(k)) {
          drawHazardHint(c, r, false);
        }
      }
    }

    // Live links between adjacent marked safe tiles + completed golden route
    drawPartialConnections();
    drawConnectedTrail(time);

    // Moving stone obstacles
    for (const m of movingObstacles) {
      const mx = m.c * TILE + TILE / 2;
      const my = m.r * TILE + TILE / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(mx + 3, my + 8, 19, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#756859';
      ctx.beginPath();
      ctx.arc(mx, my, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◆', mx, my);
      ctx.restore();
    }

    // Falling stone hazard warning indicators & stones
    for (const z of fallingZones) {
      const cx = z.c * TILE + TILE / 2;
      const cy = z.r * TILE + TILE / 2;
      const warnStart = z.period - z.warningTime - z.impactTime;
      const impactStart = z.period - z.impactTime;

      // Always show a subtle dashed amber zone marker where stones may fall
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (z.timer >= warnStart && z.timer < impactStart) {
        const p = (z.timer - warnStart) / z.warningTime; // 0 -> 1
        // Pulsing warning shadow & border
        ctx.fillStyle = `rgba(245, 158, 11, ${0.14 + p * 0.28})`;
        ctx.beginPath();
        ctx.arc(cx, cy, 8 + p * 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + Math.sin(time * 18) * 0.35})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 22 - p * 4, 0, Math.PI * 2);
        ctx.stroke();

        // Falling boulder descending from above
        const dropY = cy - (1 - p) * 90;
        ctx.fillStyle = '#5f564a';
        ctx.beginPath();
        ctx.arc(cx, dropY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2d2720';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (z.timer >= impactStart) {
        // Landed stone impact
        ctx.fillStyle = '#6c6153';
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Walls & Broken Pillars
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        if (t === T.WALL) drawWall(c, r);
        else if (t === T.PILLAR) drawBrokenPillar(c, r);
      }
    }

    // Expanding scan pulse rings
    for (const p of pulses) {
      ctx.save();
      ctx.strokeStyle = `rgba(230, 190, 108, ${p.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Player
    drawPlayer(time);

    // Particles
    for (const pt of particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ambient dust motes
    for (const m of motes) {
      ctx.fillStyle = `rgba(245, 224, 178, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small falling stone chips & dust streaks
    for (const pb of pebbles) {
      ctx.fillStyle = `rgba(168, 152, 128, ${pb.alpha})`;
      ctx.beginPath();
      ctx.arc(pb.x, pb.y, pb.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(218, 200, 170, ${pb.alpha * 0.32})`;
      ctx.fillRect(pb.x - 1, pb.y - 14, 2, 12);
    }

    ctx.restore(); // end screen shake transform

    // Subtle vignette
    const vig = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 260,
      canvas.width / 2, canvas.height / 2, 620
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,6,4,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Hazard hit flash
    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(226, 109, 90, ${hitFlash * 0.45})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  let lastTs = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    const time = ts / 1000;

    if (gameStarted && !levelWon) {
      movePlayer(dt);
    }

    // Periodically shift hazard locations & tick down collapse timer
    if (gameStarted && !levelWon) {
      collapseTimeLeft -= dt;
      updateTimerDisplay();
      if (collapseTimeLeft <= 0) {
        playTone(100, 0.45, 'sawtooth', 0.1, 55);
        showToast('The ruins collapsed! Resetting level...');
        loadLevel(levelIndex);
      }

      hazardShiftTimer -= dt;
      if (hazardShiftTimer <= 0) {
        hazardShiftTimer = levelIndex === LEVELS.length - 1 ? 6 : 10;
        shiftHazards();
      }
    }

    // Update moving obstacles & check hidden exit discovery
    if (gameStarted && !levelWon) {
      if (!exitDiscovered && revealed.has(keyOf(exitCell.c, exitCell.r))) {
        exitDiscovered = true;
        playTone(587, 0.25, 'triangle', 0.09, 880);
        showToast('Hidden Exit discovered! Connect your safe route to escape.');
      }
      for (const m of movingObstacles) {
        m.c += m.dir * m.speed * dt;
        if (m.c >= m.cMax) { m.c = m.cMax; m.dir = -1; }
        if (m.c <= m.cMin) { m.c = m.cMin; m.dir = 1; }
        const mx = m.c * TILE + TILE / 2;
        const my = m.r * TILE + TILE / 2;
        if (Math.hypot(player.x - mx, player.y - my) < player.radius + 16) {
          hitFlash = 0.35;
          playTone(120, 0.22, 'sawtooth', 0.08, 70);
          player.x = startCell.c * TILE + TILE / 2;
          player.y = startCell.r * TILE + TILE / 2;
          showToast('Hit a moving obstacle! Returned to START.');
        }
      }
    }

    // Update falling stone hazards
    if (gameStarted && !levelWon) {
      const pc = Math.floor(player.x / TILE);
      const pr = Math.floor(player.y / TILE);
      for (const z of fallingZones) {
        z.timer += dt;
        const impactStart = z.period - z.impactTime;
        if (z.timer >= impactStart && !z.impacted) {
          z.impacted = true;
          const cx = z.c * TILE + TILE / 2;
          const cy = z.r * TILE + TILE / 2;
          spawnBurst(cx, cy, '#d6c3a5', 14);
          playTone(110, 0.22, 'triangle', 0.07, 55);
          if (pc === z.c && pr === z.r) {
            hitFlash = 0.38;
            player.x = startCell.c * TILE + TILE / 2;
            player.y = startCell.r * TILE + TILE / 2;
            showToast('Hit by a falling stone! Returned to START.');
          }
        }
        if (z.timer >= z.period) {
          z.timer -= z.period;
          z.impacted = false;
        }
      }
    }

    // Update pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.r += 260 * dt;
      p.alpha = Math.max(0, 1 - p.r / p.maxR);
      if (p.r >= p.maxR) pulses.splice(i, 1);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Drift dust motes
    for (const m of motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > canvas.width) m.x = 0;
      if (m.y < 0) m.y = canvas.height;
      if (m.y > canvas.height) m.y = 0;
    }

    // Update small falling pebbles
    for (const pb of pebbles) {
      pb.y += pb.vy * dt;
      if (pb.y > canvas.height + 10) {
        pb.y = -10 - Math.random() * 60;
        pb.x = Math.random() * canvas.width;
      }
    }

    if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - dt);
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.textContent = '';
    }

    render(time);
    requestAnimationFrame(loop);
  }

  function screenToCell(ev) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (ev.clientX - rect.left) * scaleX;
    const my = (ev.clientY - rect.top) * scaleY;
    return {
      c: Math.floor(mx / TILE),
      r: Math.floor(my / TILE),
    };
  }

  // Events
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    keys.add(k);
    ensureAudio();

    if (k === ' ') triggerPulse();
    if (k === '1') setActiveTool('safe');
    if (k === '2') setActiveTool('hazard');
    if (k === '3') setActiveTool('erase');
    if (k === 'f') {
      const tc = Math.floor((player.x + Math.cos(player.facing) * TILE * 0.85) / TILE);
      const tr = Math.floor((player.y + Math.sin(player.facing) * TILE * 0.85) / TILE);
      if (selectCell(tc, tr)) showToast(`Selected floor tile (${tc}, ${tr}).`);
    }
    if (k === 'e' || k === 'enter') {
      const tc = inBounds(selectedCell.c, selectedCell.r) ? selectedCell.c : Math.floor(player.x / TILE);
      const tr = inBounds(selectedCell.c, selectedCell.r) ? selectedCell.r : Math.floor(player.y / TILE);
      applyActiveTool(tc, tr);
    }
    if (k === 'q') {
      const tc = inBounds(hoverCell.c, hoverCell.r) ? hoverCell.c : Math.floor(player.x / TILE);
      const tr = inBounds(hoverCell.c, hoverCell.r) ? hoverCell.r : Math.floor(player.y / TILE);
      selectCell(tc, tr);
      toggleHazardMark(tc, tr);
      updateSelectedReadout();
    }
    if (k === 'r') loadLevel(levelIndex);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('mousemove', (e) => {
    const cell = screenToCell(e);
    hoverCell.c = cell.c;
    hoverCell.r = cell.r;
  });

  canvas.addEventListener('mouseleave', () => {
    hoverCell.c = -1;
    hoverCell.r = -1;
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const { c, r } = screenToCell(e);
    applyActiveTool(c, r);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    ensureAudio();
    const { c, r } = screenToCell(e);
    selectCell(c, r);
    toggleHazardMark(c, r);
    updateSelectedReadout();
  });

  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureAudio();
      setActiveTool(btn.dataset.tool);
    });
  });

  applyBtn.addEventListener('click', () => {
    ensureAudio();
    const tc = inBounds(selectedCell.c, selectedCell.r) ? selectedCell.c : Math.floor(player.x / TILE);
    const tr = inBounds(selectedCell.c, selectedCell.r) ? selectedCell.r : Math.floor(player.y / TILE);
    applyActiveTool(tc, tr);
  });

  scanBtn.addEventListener('click', () => {
    ensureAudio();
    triggerPulse();
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    ensureAudio();
    gameStarted = true;
    levelStartTime = performance.now();
    startOverlay.classList.add('hidden');
    showToast('Mark a continuous safe route from START to the Exit Gate.');
  });

  document.getElementById('next-btn').addEventListener('click', () => {
    ensureAudio();
    winOverlay.classList.add('hidden');
    if (levelIndex === LEVELS.length - 1) score = 0;
    loadLevel(levelIndex + 1);
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    ensureAudio();
    loadLevel(levelIndex);
  });

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  loadLevel(0);
  requestAnimationFrame(loop);
})();
