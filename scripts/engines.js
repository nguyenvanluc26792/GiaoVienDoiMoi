window.GVDM = window.GVDM || {};

(function (ns) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let _ctx = null;

  function tone(freq = 540, dur = 0.12, type = 'triangle', vol = 0.12) {
    try {
      if (!AudioCtx) return;
      if (!_ctx) _ctx = new AudioCtx();
      const osc = _ctx.createOscillator();
      const g = _ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, _ctx.currentTime);
      g.gain.setValueAtTime(vol, _ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + dur);
      osc.connect(g);
      g.connect(_ctx.destination);
      osc.start();
      osc.stop(_ctx.currentTime + dur);
    } catch (_) {}
  }

  function burstConfetti() {
    try {
      const cv = document.createElement('canvas');
      cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      document.body.appendChild(cv);
      const ctx = cv.getContext('2d');
      const cols = ['#f59e0b', '#ec4899', '#2563eb', '#16a34a', '#eab308', '#a855f7'];
      const parts = Array.from({ length: 70 }, () => ({
        x: cv.width / 2 + (Math.random() - 0.5) * 180,
        y: cv.height * 0.45,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        sz: Math.random() * 7 + 4,
        c: cols[Math.floor(Math.random() * cols.length)],
        life: 1,
      }));
      function frame() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        let alive = false;
        for (const p of parts) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.42;
          p.life -= 0.016;
          if (p.life > 0) {
            alive = true;
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.c;
            ctx.fillRect(p.x, p.y, p.sz, p.sz);
          }
        }
        if (alive) requestAnimationFrame(frame);
        else cv.remove();
      }
      requestAnimationFrame(frame);
    } catch (_) {}
  }

  const okSfx = () => { tone(523, 0.1); setTimeout(() => tone(659, 0.1), 90); setTimeout(() => tone(784, 0.2), 180); burstConfetti(); };
  const errSfx = () => { tone(240, 0.15, 'sawtooth', 0.08); setTimeout(() => tone(180, 0.2, 'sawtooth', 0.08), 140); };

  function loadLS(key, def) {
    try { const r = localStorage.getItem(`gvdm_${key}`); return r ? JSON.parse(r) : def; } catch (_) { return def; }
  }
  function saveLS(key, val) {
    try { localStorage.setItem(`gvdm_${key}`, JSON.stringify(val)); } catch (_) {}
  }

  // 1. Wheel (Gọi tên ngẫu nhiên)
  function mountWheel(root, tool) {
    let items = loadLS(tool.id, ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khánh', 'Linh', 'Minh']);
    let angle = 0, spinning = false;
    const colors = ['#ea580c', '#2563eb', '#16a34a', '#9333ea', '#e11d48', '#0891b2', '#ca8a04', '#4f46e5'];

    root.innerHTML = `
      <div class="gv-stage" style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:16px">
        <div class="gv-center" style="display:flex;flex-direction:column;gap:12px">
          <div style="position:relative">
            <div style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);font-size:24px;color:#dc2626">▼</div>
            <canvas id="gv-wheel-cv" width="340" height="340"></canvas>
          </div>
          <strong id="gv-wheel-res">Bấm Quay để chọn ngẫu nhiên</strong>
          <button type="button" class="gv-btn gv-btn--primary" id="gv-wheel-btn">🎡 Quay ngay</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <strong>Danh sách học sinh (mỗi dòng 1 tên)</strong>
          <textarea id="gv-wheel-txt" rows="10" style="width:100%;padding:10px;border-radius:8px;border:1px solid #cbd5e1">${items.join('\n')}</textarea>
          <button type="button" class="gv-btn gv-btn--navy" id="gv-wheel-save">💾 Lưu danh sách</button>
        </div>
      </div>
    `;
    const cv = root.querySelector('#gv-wheel-cv');
    const ctx = cv.getContext('2d');
    const res = root.querySelector('#gv-wheel-res');

    function draw() {
      const list = items.length ? items : ['Trống'];
      const sl = (Math.PI * 2) / list.length;
      ctx.clearRect(0, 0, 340, 340);
      list.forEach((lbl, i) => {
        const st = angle + i * sl;
        ctx.beginPath(); ctx.moveTo(170, 170); ctx.arc(170, 170, 160, st, st + sl);
        ctx.fillStyle = colors[i % colors.length]; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.translate(170, 170); ctx.rotate(st + sl / 2);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
        ctx.fillText(lbl.slice(0, 16), 146, 5); ctx.restore();
      });
    }
    draw();

    root.querySelector('#gv-wheel-btn').addEventListener('click', () => {
      if (spinning || !items.length) return;
      spinning = true;
      const start = angle, target = start + Math.random() * Math.PI * 2 + Math.PI * 10, t0 = performance.now();
      function step(now) {
        const p = Math.min(1, (now - t0) / 3000);
        angle = start + (target - start) * (1 - Math.pow(1 - p, 3));
        draw();
        if (p < 1) requestAnimationFrame(step);
        else {
          spinning = false;
          const sl = (Math.PI * 2) / items.length;
          const norm = (((-Math.PI / 2 - angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          res.textContent = `🎉 Xin mời: ${items[Math.floor(norm / sl) % items.length]}`;
          okSfx();
        }
      }
      requestAnimationFrame(step);
    });

    root.querySelector('#gv-wheel-save').addEventListener('click', () => {
      items = root.querySelector('#gv-wheel-txt').value.split('\n').map((s) => s.trim()).filter(Boolean);
      saveLS(tool.id, items);
      draw();
      res.textContent = `Đã lưu ${items.length} tên!`;
    });
  }

  // 2. Timer
  function mountTimer(root) {
    let rem = 60, tot = 60, id = null;
    root.innerHTML = `
      <div class="gv-stage gv-center">
        <div id="gv-t-val" style="font-size:64px;font-weight:800;font-variant-numeric:tabular-nums">01:00</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="gv-btn gv-btn--ghost" data-s="30">30s</button>
          <button type="button" class="gv-btn gv-btn--ghost" data-s="60">1 phút</button>
          <button type="button" class="gv-btn gv-btn--ghost" data-s="180">3 phút</button>
          <button type="button" class="gv-btn gv-btn--ghost" data-s="300">5 phút</button>
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" class="gv-btn gv-btn--primary" id="gv-t-go">▶ Bắt đầu</button>
          <button type="button" class="gv-btn gv-btn--ghost" id="gv-t-stop">⏸ Dừng</button>
          <button type="button" class="gv-btn gv-btn--ghost" id="gv-t-rst">↺ Đặt lại</button>
        </div>
      </div>
    `;
    const val = root.querySelector('#gv-t-val');
    const draw = () => {
      val.textContent = `${String(Math.floor(rem / 60)).padStart(2, '0')}:${String(rem % 60).padStart(2, '0')}`;
    };
    const clear = () => { if (id) clearInterval(id); id = null; };
    root.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { clear(); tot = rem = Number(b.dataset.s); draw(); }));
    root.querySelector('#gv-t-go').addEventListener('click', () => {
      if (id || rem <= 0) return;
      id = setInterval(() => {
        rem -= 1; draw();
        if (rem <= 5 && rem > 0) tone(880, 0.04);
        if (rem <= 0) { clear(); okSfx(); }
      }, 1000);
    });
    root.querySelector('#gv-t-stop').addEventListener('click', clear);
    root.querySelector('#gv-t-rst').addEventListener('click', () => { clear(); rem = tot; draw(); });
    return clear;
  }

  // 3. Noise Tracker (Rồng ngủ quản lý lớp - dùng Micro thật)
  function mountNoise(root) {
    let stream = null, raf = null, ctxA = null, asleep = true;
    root.innerHTML = `
      <div class="gv-stage gv-center">
        <div id="gv-dragon-icon" style="font-size:76px">🐉💤</div>
        <div class="gv-noise-bar"><div class="gv-noise-fill" id="gv-noise-fill" style="width:0%"></div></div>
        <strong id="gv-noise-msg">Bấm "Bật Micro" để theo dõi độ ồn lớp học</strong>
        <button type="button" class="gv-btn gv-btn--primary" id="gv-noise-btn">🎤 Bật Micro</button>
      </div>
    `;
    const icon = root.querySelector('#gv-dragon-icon');
    const fill = root.querySelector('#gv-noise-fill');
    const msg = root.querySelector('#gv-noise-msg');
    const btn = root.querySelector('#gv-noise-btn');

    btn.addEventListener('click', async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ctxA = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctxA.createMediaStreamSource(stream);
        const analyser = ctxA.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        btn.style.display = 'none';

        function tick() {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          const pct = Math.min(100, Math.round((avg / 90) * 100));
          fill.style.width = `${pct}%`;
          if (pct > 65 && asleep) {
            asleep = false;
            icon.textContent = '🐉🔥';
            msg.textContent = '⚠️ Lớp hơi ồn rồi! Rồng đã tỉnh giấc!';
            errSfx();
          } else if (pct <= 45 && !asleep) {
            asleep = true;
            icon.textContent = '🐉💤';
            msg.textContent = '✅ Lớp trật tự, rồng đang ngủ ngon.';
          }
          raf = requestAnimationFrame(tick);
        }
        tick();
      } catch (_) {
        msg.textContent = '⚠️ Không mở được Micro (kiểm tra quyền Micro).';
      }
    });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      try { ctxA?.close(); } catch (_) {}
    };
  }

  // 4. Minesweeper (Dò mìn)
  function mountMinesweeper(root) {
    const mines = new Set();
    while (mines.size < 3) mines.add(Math.floor(Math.random() * 16));
    const opened = new Set();
    let lost = false;

    root.innerHTML = `
      <div class="gv-stage gv-center">
        <strong id="gv-mine-msg">Mở các ô an toàn (tránh 3 quả mìn ẩn)!</strong>
        <div class="gv-mine-grid" id="gv-mine-grid"></div>
        <button type="button" class="gv-btn gv-btn--ghost" id="gv-mine-rst">↺ Chơi lại</button>
      </div>
    `;
    const grid = root.querySelector('#gv-mine-grid');
    const msg = root.querySelector('#gv-mine-msg');

    function render() {
      grid.innerHTML = Array.from({ length: 16 }, (_, i) => {
        const isOpen = opened.has(i);
        const isMine = mines.has(i);
        let cls = 'gv-mine-cell', txt = '?';
        if (isOpen) { cls += isMine ? ' is-boom' : ' is-safe'; txt = isMine ? '💥' : '⭐'; }
        return `<button type="button" class="${cls}" data-m="${i}">${txt}</button>`;
      }).join('');
      grid.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
        if (lost) return;
        const i = Number(b.dataset.m);
        if (opened.has(i)) return;
        opened.add(i);
        if (mines.has(i)) {
          lost = true; msg.textContent = '💥 Trúng mìn rồi! Thử lại nhé.'; errSfx();
        } else {
          okSfx();
          if (opened.size === 13) msg.textContent = '🏆 Xuất sắc! Bạn đã mở hết toàn bộ ô an toàn!';
        }
        render();
      }));
    }
    render();
    root.querySelector('#gv-mine-rst').addEventListener('click', () => mountMinesweeper(root));
  }

  // 5. Flashcard
  function mountFlashcard(root, tool) {
    let cards = loadLS(tool.id, [
      { front: 'Apple', back: 'Quả táo 🍎' },
      { front: 'Classroom', back: 'Lớp học 🏫' },
      { front: 'Knowledge', back: 'Tri thức 📚' },
    ]);
    let idx = 0, flipped = false;

    root.innerHTML = `
      <div class="gv-stage gv-center">
        <div class="gv-flashcard" id="gv-fc-box"></div>
        <div style="display:flex;gap:10px">
          <button type="button" class="gv-btn gv-btn--ghost" id="gv-fc-prev">◀ Trước</button>
          <button type="button" class="gv-btn gv-btn--primary" id="gv-fc-flip">🔄 Lật thẻ</button>
          <button type="button" class="gv-btn gv-btn--ghost" id="gv-fc-next">Sau ▶</button>
        </div>
        <small id="gv-fc-idx"></small>
      </div>
    `;
    const box = root.querySelector('#gv-fc-box');
    const lbl = root.querySelector('#gv-fc-idx');
    const draw = () => {
      const c = cards[idx];
      box.textContent = flipped ? c.back : c.front;
      lbl.textContent = `Thẻ ${idx + 1} / ${cards.length} (bấm vào thẻ để lật)`;
    };
    const toggle = () => { flipped = !flipped; tone(600, 0.06); draw(); };
    box.addEventListener('click', toggle);
    root.querySelector('#gv-fc-flip').addEventListener('click', toggle);
    root.querySelector('#gv-fc-prev').addEventListener('click', () => { idx = (idx - 1 + cards.length) % cards.length; flipped = false; draw(); });
    root.querySelector('#gv-fc-next').addEventListener('click', () => { idx = (idx + 1) % cards.length; flipped = false; draw(); });
    draw();
  }

  // 6. Mind Map
  function mountMindmap(root, tool) {
    let nodes = loadLS(tool.id, ['Chủ đề chính', 'Ý 1: Khái niệm', 'Ý 2: Ví dụ', 'Ý 3: Thực hành']);
    root.innerHTML = `
      <div class="gv-stage gv-center">
        <div class="gv-mindmap-nodes" id="gv-mm-list"></div>
        <div style="display:flex;gap:8px;width:100%;max-width:460px">
          <input id="gv-mm-in" type="text" placeholder="Nhập nhánh mới..." style="flex:1;padding:10px;border-radius:8px;border:1px solid #cbd5e1" />
          <button type="button" class="gv-btn gv-btn--primary" id="gv-mm-add">+ Thêm</button>
        </div>
      </div>
    `;
    const list = root.querySelector('#gv-mm-list');
    const draw = () => {
      list.innerHTML = nodes.map((n, i) => `<span class="gv-mindmap-node">${n} <button type="button" data-del="${i}" style="border:0;background:none;cursor:pointer;color:#dc2626">×</button></span>`).join('');
      list.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        nodes.splice(Number(b.dataset.del), 1); saveLS(tool.id, nodes); draw();
      }));
    };
    draw();
    root.querySelector('#gv-mm-add').addEventListener('click', () => {
      const v = root.querySelector('#gv-mm-in').value.trim();
      if (!v) return;
      nodes.push(v); saveLS(tool.id, nodes); root.querySelector('#gv-mm-in').value = ''; draw();
    });
  }

  // 7. HTML Embed Game (Game tự tạo)
  function mountEmbed(root) {
    root.innerHTML = `
      <div class="gv-stage">
        <strong>Dán mã HTML/CSS/JS tự tạo để chạy Offline:</strong>
        <textarea id="gv-emb-code" rows="6" style="width:100%;padding:10px;border-radius:8px;border:1px solid #cbd5e1">&lt;h2 style="font-family:sans-serif;color:#ea580c"&gt;Xin chào lớp học!&lt;/h2&gt;&lt;button onclick="alert('Chạy offline thành công!')"&gt;Bấm thử&lt;/button&gt;</textarea>
        <button type="button" class="gv-btn gv-btn--primary" id="gv-emb-run">▶ Chạy mã HTML</button>
        <iframe id="gv-emb-frame" class="gv-embed-frame" sandbox="allow-scripts"></iframe>
      </div>
    `;
    const run = () => {
      root.querySelector('#gv-emb-frame').srcdoc = root.querySelector('#gv-emb-code').value;
    };
    root.querySelector('#gv-emb-run').addEventListener('click', run);
    run();
  }

  // 8. Camera Pose & Head-Tilt Engine (Thể dục ABC / Quiz Nghiêng Đầu)
  function mountCameraPose(root, tool) {
    const isTilt = tool.id === 'head-tilt-quiz';
    const qs = [
      { q: 'Một tuần có bao nhiêu ngày?', opts: ['5 ngày', '6 ngày', '7 ngày', '8 ngày'], a: 2 },
      { q: 'Thủ đô của Việt Nam là gì?', opts: ['Hà Nội', 'Đà Nẵng', 'Huế', 'Cần Thơ'], a: 0 },
      { q: '15 × 4 bằng bao nhiêu?', opts: ['50', '60', '70', '45'], a: 1 },
      { q: 'Nước sôi ở nhiệt độ bao nhiêu độ C?', opts: ['90°C', '80°C', '100°C', '120°C'], a: 2 },
    ];

    const posePresets = isTilt
      ? [
          { id: 'left', label: 'Nghiêng đầu TRÁI', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="28" cy="24" r="12" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><path d="M22 40 L48 40 L46 66 L24 66 Z" fill="#2563eb"/><text x="56" y="30" font-size="20">⬅️</text></svg>' },
          { id: 'right', label: 'Nghiêng đầu PHẢI', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="52" cy="24" r="12" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><path d="M32 40 L58 40 L56 66 L34 66 Z" fill="#2563eb"/><text x="8" y="30" font-size="20">➡️</text></svg>' },
          { id: 'up', label: 'Ngẩng / Giơ 2 tay', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="20" r="11" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><path d="M28 36 L52 36 L50 64 L30 64 Z" fill="#2563eb"/><path d="M28 38 L16 14 M52 38 L64 14" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
          { id: 'nod', label: 'Cúi / Khoanh tay', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="28" r="11" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><path d="M28 40 L52 40 L50 64 L30 64 Z" fill="#2563eb"/><path d="M28 44 L48 52 M52 44 L32 52" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
        ]
      : [
          { id: 'both_up', label: '🙆 Hai tay giơ cao', l: 'up', r: 'up', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="20" r="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><rect x="30" y="32" width="20" height="28" rx="4" fill="#fff" stroke="#cbd5e1"/><polygon points="35,32 45,32 40,42" fill="#ef4444"/><path d="M30 35 L16 12 M50 35 L64 12" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
          { id: 'left_up', label: '🙋 Tay trái giơ cao', l: 'up', r: 'down', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="20" r="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><rect x="30" y="32" width="20" height="28" rx="4" fill="#fff" stroke="#cbd5e1"/><polygon points="35,32 45,32 40,42" fill="#ef4444"/><path d="M30 35 L16 12 M50 35 L60 54" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
          { id: 'right_up', label: '🙋‍♂️ Tay phải giơ cao', l: 'down', r: 'up', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="20" r="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><rect x="30" y="32" width="20" height="28" rx="4" fill="#fff" stroke="#cbd5e1"/><polygon points="35,32 45,32 40,42" fill="#ef4444"/><path d="M30 35 L20 54 M50 35 L64 12" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
          { id: 't_pose', label: '🏃 Dang ngang 2 tay', l: 'out', r: 'out', svg: '<svg viewBox="0 0 80 72" width="68" height="60"><circle cx="40" cy="20" r="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/><rect x="30" y="32" width="20" height="28" rx="4" fill="#fff" stroke="#cbd5e1"/><polygon points="35,32 45,32 40,42" fill="#ef4444"/><path d="M30 35 L8 35 M50 35 L72 35" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/></svg>' },
        ];

    let idx = 0, score = 0, locked = false, stream = null, rafId = null, landmarker = null;
    let holdIdx = -1, holdSince = 0;

    root.innerHTML = `
      <div class="gv-pose-stage">
        <div class="gv-pose-banner">
          <h3 id="gv-pose-q"></h3>
          <div class="gv-pose-pill" id="gv-pose-fb">Đang bật camera để nhận diện tư thế...</div>
        </div>
        <div class="gv-pose-arena">
          <div class="gv-pose-col" id="gv-pose-left"></div>
          <div class="gv-pose-cam">
            <video id="gv-pose-video" autoplay playsinline muted style="display:none"></video>
            <canvas id="gv-pose-canvas" width="360" height="270"></canvas>
            <small id="gv-pose-status">📷 Đang khởi tạo Camera...</small>
          </div>
          <div class="gv-pose-col" id="gv-pose-right"></div>
        </div>
        <div class="gv-pose-foot">
          <span id="gv-pose-prog">Câu 1 / ${qs.length}</span>
          <span>Điểm: <strong id="gv-pose-score">0</strong></span>
        </div>
      </div>
    `;

    const video = root.querySelector('#gv-pose-video');
    const canvas = root.querySelector('#gv-pose-canvas');
    const ctx = canvas.getContext('2d');
    const statusEl = root.querySelector('#gv-pose-status');
    const qEl = root.querySelector('#gv-pose-q');
    const fbEl = root.querySelector('#gv-pose-fb');
    const leftEl = root.querySelector('#gv-pose-left');
    const rightEl = root.querySelector('#gv-pose-right');
    const progEl = root.querySelector('#gv-pose-prog');
    const scoreEl = root.querySelector('#gv-pose-score');

    let lastFb = '';
    const setFb = (t) => { if (t !== lastFb) { lastFb = t; fbEl.textContent = t; } };

    function submit(chosen) {
      if (locked || idx >= qs.length) return;
      locked = true;
      const item = qs[idx];
      const btns = root.querySelectorAll('.gv-pose-card');
      btns.forEach((b) => (b.disabled = true));
      if (chosen === item.a) {
        btns[chosen]?.classList.add('is-correct');
        score += 1;
        scoreEl.textContent = String(score);
        setFb(`✅ Chính xác! Đáp án ${String.fromCharCode(65 + chosen)}.`);
        okSfx();
      } else {
        btns[chosen]?.classList.add('is-wrong');
        btns[item.a]?.classList.add('is-correct');
        setFb(`❌ Chưa đúng! Đáp án đúng là ${String.fromCharCode(65 + item.a)}.`);
        errSfx();
      }
      setTimeout(() => {
        idx += 1;
        holdIdx = -1;
        holdSince = 0;
        locked = false;
        renderQ();
      }, 1200);
    }

    const themes = ['a', 'b', 'c', 'd'];
    function cardHtml(opt, i) {
      const p = posePresets[i];
      return `
        <button type="button" class="gv-pose-card gv-pose-card--${themes[i]}" data-pose-opt="${i}">
          <span class="gv-pose-letter">${String.fromCharCode(65 + i)}</span>
          ${p.svg}
          <div style="flex:1">
            <div class="gv-pose-ans">${opt}</div>
            <small>${p.label}</small>
          </div>
          <div class="gv-pose-bar"><div class="gv-pose-fill" id="gv-pose-fill-${i}" style="width:0%"></div></div>
        </button>
      `;
    }

    function renderQ() {
      if (idx >= qs.length) {
        qEl.textContent = `🎉 Hoàn thành: ${score} / ${qs.length} điểm!`;
        leftEl.innerHTML = '';
        rightEl.innerHTML = `<button type="button" class="gv-btn gv-btn--primary" id="gv-pose-replay">↺ Chơi lại</button>`;
        setFb('Hoàn thành! Bấm Chơi lại để tiếp tục.');
        rightEl.querySelector('#gv-pose-replay').addEventListener('click', () => {
          idx = 0; score = 0; scoreEl.textContent = '0'; renderQ();
        });
        return;
      }
      const item = qs[idx];
      progEl.textContent = `Câu ${idx + 1} / ${qs.length}`;
      qEl.textContent = item.q;
      leftEl.innerHTML = cardHtml(item.opts[0], 0) + cardHtml(item.opts[1], 1);
      rightEl.innerHTML = cardHtml(item.opts[2], 2) + cardHtml(item.opts[3], 3);
      root.querySelectorAll('[data-pose-opt]').forEach((b) =>
        b.addEventListener('click', () => submit(Number(b.dataset.poseOpt)))
      );
    }

    function classifyPose(lm) {
      if (!lm) return -1;
      const ls = lm[11], rs = lm[12], lw = lm[15], rw = lm[16], nose = lm[0];
      if (!ls || !rs || !lw || !rw) return -1;
      if (isTilt && nose) {
        const midX = (ls.x + rs.x) / 2;
        const dx = (1 - nose.x) - (1 - midX);
        if (dx < -0.06) return 0; // tilt left
        if (dx > 0.06) return 1; // tilt right
        if (lw.y < ls.y - 0.12 && rw.y < rs.y - 0.12) return 2;
        return -1;
      }
      const lUp = lw.y < ls.y - 0.1;
      const rUp = rw.y < rs.y - 0.1;
      const spread = Math.abs(lw.x - rw.x) > Math.abs(ls.x - rs.x) * 1.9;
      if (lUp && rUp) return 0; // A: cả 2 tay giơ cao
      if (lUp && !rUp) return 1; // B: giơ tay bên trái màn hình (khớp hình B)
      if (rUp && !lUp) return 2; // C: giơ tay bên phải màn hình (khớp hình C)
      if (spread && !lUp && !rUp) return 3; // D: dang ngang 2 tay
      return -1;
    }

    let lastT = -1;
    function loop() {
      if (video.readyState >= 2) {
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        if (landmarker && video.currentTime !== lastT && !locked && idx < qs.length) {
          lastT = video.currentTime;
          const now = performance.now();
          const res = landmarker.detectForVideo(video, now);
          const lm = res?.landmarks?.[0];
          if (lm) {
            // Draw upper body skeleton
            const pairs = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16]];
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            pairs.forEach(([a, b]) => {
              if (lm[a] && lm[b]) {
                ctx.beginPath();
                ctx.moveTo((1 - lm[a].x) * canvas.width, lm[a].y * canvas.height);
                ctx.lineTo((1 - lm[b].x) * canvas.width, lm[b].y * canvas.height);
                ctx.stroke();
              }
            });
            const detected = classifyPose(lm);
            if (detected !== -1) {
              if (holdIdx !== detected) { holdIdx = detected; holdSince = now; }
              const pct = Math.min(100, Math.round(((now - holdSince) / 1000) * 100));
              posePresets.forEach((_, i) => {
                const f = root.querySelector(`#gv-pose-fill-${i}`);
                if (f) f.style.width = `${i === detected ? pct : 0}%`;
              });
              setFb(`🎯 Đang giữ đáp án ${String.fromCharCode(65 + detected)} (${pct}%)...`);
              if (pct >= 100) submit(detected);
            } else {
              holdIdx = -1;
              posePresets.forEach((_, i) => {
                const f = root.querySelector(`#gv-pose-fill-${i}`);
                if (f) f.style.width = '0%';
              });
              setFb('Tạo dáng theo hình mẫu A/B/C/D (hoặc bấm trực tiếp)!');
            }
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 }, audio: false });
        video.srcObject = stream;
        await video.play();
        rafId = requestAnimationFrame(loop);
        statusEl.textContent = '⏳ Đang nạp MediaPipe Pose (AI cục bộ)...';
        const vision = await import('./ai/vision_bundle.mjs');
        const fileset = await vision.FilesetResolver.forVisionTasks('./ai/wasm');
        landmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: './ai/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
        statusEl.textContent = '🟢 Camera & Pose AI sẵn sàng';
      } catch (_) {
        statusEl.textContent = '⚠️ Offline không có model AI (vẫn bấm chọn A/B/C/D được)';
      }
    })();

    renderQ();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      try { landmarker?.close?.(); } catch (_) {}
    };
  }

  // 9. Default Quiz / Race fallback
  function mountQuiz(root, tool) {
    const qs = [
      { q: 'Thủ đô của Việt Nam là gì?', opts: ['Hà Nội', 'Đà Nẵng', 'Huế', 'Cần Thơ'], a: 0 },
      { q: '15 × 4 bằng bao nhiêu?', opts: ['50', '60', '70', '45'], a: 1 },
      { q: 'Nước sôi ở nhiệt độ bao nhiêu độ C?', opts: ['90°C', '80°C', '100°C', '120°C'], a: 2 },
    ];
    let idx = 0, score = 0;
    function render() {
      if (idx >= qs.length) {
        root.innerHTML = `<div class="gv-stage gv-center"><h3>🎉 Hoàn thành: ${score}/${qs.length}</h3><button class="gv-btn gv-btn--primary" id="gv-q-rst">↺ Chơi lại</button></div>`;
        root.querySelector('#gv-q-rst').addEventListener('click', () => { idx = 0; score = 0; render(); });
        return;
      }
      const item = qs[idx];
      root.innerHTML = `
        <div class="gv-stage">
          <div style="display:flex;justify-content:space-between"><span>Câu ${idx + 1}/${qs.length}</span><strong>Điểm: ${score}</strong></div>
          <h3 style="margin:0">${item.q}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            ${item.opts.map((o, i) => `<button type="button" class="gv-btn gv-btn--ghost" data-o="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
          </div>
          <strong id="gv-q-fb">Chọn 1 đáp án (${tool.title})</strong>
        </div>
      `;
      root.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
        const c = Number(b.dataset.o);
        if (c === item.a) { score++; okSfx(); root.querySelector('#gv-q-fb').textContent = '✅ Chính xác!'; }
        else { errSfx(); root.querySelector('#gv-q-fb').textContent = `❌ Đáp án đúng: ${String.fromCharCode(65 + item.a)}`; }
        setTimeout(() => { idx++; render(); }, 900);
      }));
    }
    render();
  }

  ns.launchTool = function (root, tool) {
    if (tool.engine === 'wheel') return mountWheel(root, tool);
    if (tool.engine === 'timer') return mountTimer(root);
    if (tool.engine === 'noise') return mountNoise(root);
    if (tool.engine === 'minesweeper') return mountMinesweeper(root);
    if (tool.engine === 'flashcard') return mountFlashcard(root, tool);
    if (tool.engine === 'mindmap') return mountMindmap(root, tool);
    if (tool.engine === 'embed') return mountEmbed(root);
    if (tool.engine === 'camera_tilt') return mountCameraPose(root, tool);
    return mountQuiz(root, tool);
  };
})(window.GVDM);
