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

  // 8. Camera Pose & Head-Tilt Engine (Thể dục ABC / Quiz Nghiêng Đầu - giao diện chuẩn giaoviendoimoi.com)
  const POSE_CAM_IMGS = {"cam1": "data:image/webp;base64,UklGRmwgAABXRUJQVlA4WAoAAAAQAAAAdAAA2wAAQUxQSKQLAAAB8If/nyG5/v89ns/q3djOsW3m5Ni2bdu2bdu2bds+sZNXcrDZbFU9H3/MdO9sV7+NKyImAP/vXfm3SZ38WyCqrlZVpQaAVpxo5lA4c9LngbPnglaYqAJAnzkXWGe3/fbbcaW5hjYB2nwvR+8BJxUlGYDOSx1w52cjJ7SR5F+jf3rp9OFdMXQM/YFQl6m6TKpFHNC0/OVfTmWtBe8ja//+6uQ+F1psGYYqdkDXvZ5rIRl8iNFIMsbgPcmv32AbH2la7ZJ77rlw3S4VIg5Ne3xMWghmbKeFQNKs5d3pJBnPhVSFA9Z+mYze2NgYWLfV/3Da/otrVWTofeE/9J4dHGLkmxt2ATKpAnFY5QMysKR/XDw/RNMTwc6T2WYsZ4zkHwc7ZKmJw2nGwPJGTz44N1xaonohLbDUwfPn4XApicP59Maye05dDy6hDMcwGMvvOWE4XDKKjVtiZIqBv88NTUSx0GhGpun5eBcnSYj2eIWeiVrg8XBJKC6gZ7Jm4xYQTUCx9Ixo6TDwJiQgkj3LwITNpi0H11GaKaDQAg5bzoqWEj3vEe0oAAo0QXJEmt9hYNJmUxeBdohg4WMWBDZ4Y29IPYeNvVlajLwIriOck8f4/Vzuc05bEq5GNHuMgcl93k2kA4DBP3te32t05LHIahwWnsyYmvHv1eEaJcjWXgyvM05Y83vaQyqAIMM+MTL5wFORNcph59bRR3zGaM+NIn8aCKei4p5kqIIXmiENUpzLukYaW1cSwAEDf6ClFzlitoY52cW8jySjMdo+GHzLl3tjtTZj+sZ/hsE1SNDtMwbWDzyty9vkJ9iCsQIYuHejBMMX28NbTuTj13BmfB4nVEPkRdCGOGzU8tfzU2n1amPkgbidoRqebVCGbS2ysEXjhLmr4zWRhoh0fZutVoSMfL8THqyKDzpBGgHFUr/QFwt8SPAkYzV80q1BUKzwB2M7bkN1fNS1UciwzM+MRTwvBe6LvhLi21nDkGGdVrM8i3Eb4D6GKgh8HYpGS+Yeoc+L/KofZLebp9LS+/uOrUQaBoc1ZwUrcA4yRf9RjKlFjh4CRQcqrqXPCXwyE5XZf6mCD7o66QiRAR+yrZ7F1o3hVB+0kFqw56DoUMWcbzDWYeBTEIfDGFOLPL2j4ND7imB1aC3rIsPi05l8yzC4DoJD568Y6gS+rA6d3rOQVuTHXSEdhUwuYKxjsXUrNOMM+rQ8r4JDh6sMa6HVMPDjrg5L/MmYktn0lcog6PItYx1G7oOs6Y60Au+BSMdBcTpD3vf9HHagpWTcFU0oxXzjGOsw8DgcMcnSsm9Wh5YAqs/T14s24hLSmHTk+EWgJchwIGO9WotM3PPhUigGjaDlWGDy0UbNDe04KK5lyKGlZ5y5DlwplpthllOBxraNkZVAxD1HXyUz14ErATLsyVAl4xeGlkGkz5cWKyPwLScopcNpDBWyF1w5VBYYb1YN1srnOilK6nADQ3LRLPrAz+dFiVaYYTExY228a04oSuvkNoa0LI6YMvXrWzYHFOVVrPyPJRX4eN9FFuoCiKDMipsZErLQsgYAqBOU2mGlv6Kl43kXnIqg9IrLGJLx/GE2EaQoMv84s0QCx64ARZoOpzAkYZ5jVkOGRFWG/mgxAR/5+ZJwSNZhJwYrl8UQOfOa/nBIV7TL0wxlit6TfGZNwCFlxWLTGUtEcuId6zdDBWk7HBOilWf8PQcsAkiG1J3MNZ6xJJEfzw6gyQnSw06zopXE7O8DUStOEhNpfoGeZY2cdfIhh+04GwBJS7HYVLPSkEaSo+/ctrO4xDZgZJlCCJHkXYosJcFcvzOUqG5sizy9L1xCUGzWGq1kpEV+sTY0ITgcbd7KRgbOPAwuIXG4kL589OQhcOlAtdMz9OVjiP+sDU0HggHvMZSPkb8OFEkHDvP8yFA+Bl4JlxAcVpnMUD6LM9eGSwgZNp1hsXQMfLO7SkJowm5tIZaOkdtBU4LDcQxWumCf9FVJSTK5gt7KxsBD4FKCSHYrY+mifddPJCWodHmdoWyMPBqaFBwuT+LXoaIpCTq9x1g6Rh4Pl1aPn5KwX+cRTUix1DRa+Rh4GVJy2JHGBM0mLQZNaVfGFBh4U1oHJWI2ZQm4ZDIclwg9rxVNxuEahjTa+EYTJBXFk4kEtm4PRaIi8nIaxt+2giAZNL+dROT3CyBDQkN+SMLzFZdpOg5LT6UlEDllUbiUlp2WhEXulVKGYX8nQc9z0trYWxKBt0FS2oORKRq/6wZJxuFYhkRahkMTOpdtSdC4K1xCl6QSeVpSV9OnEfgYNBnFjem87kTSuY0hlV/mhKYiuCsV47Sl4NK5Mxlr2y4dxS30adDzwpSuT+gGaCoO55UvWp3ARxSSSIatzKxkuZGfdUtGMeg786WyOOMfq/d7/2TgcDh9KFFs5WHXMpCkta4Ol4pop8tZZuMbnYe1mpGM3D0diMhW79FKYvzryiHS8xOGOidCk4Eolv6bVo7AdzM04XJ6koHPiqQD59b25fmsnzZje0aSxlHzQBPC8QwsZ+SIudCES+lJMnJfZCldUhozvxace6me501w6UBfYCwJI3cE+n3OWBP5UU9IKoIu35Yn8CxgzpF5I4ZC0+n1I608twFz/JE3cvZ0FAtNLtODwOAfq8Bh48DSRr7fFbP/bHUCv+gDSWdHWmmMk+bF7KPYVuN5GxSpZtiToUR/L4Wm69pYG/yWcMk4XFaqWStAui971ixj4ItNglRF8QR9aWjcAQ4YNDK0csbS0HREXmyQNSbweGSqg0eSE7aEQ7KKIT8wNKTBgWcjg2DH585fBA7pOiw+jdYA4/QWWkOezURQ1yGpJac3JPLCZxga8klXCOA0U6S1yswGHX4zfUM+7wVF+g7rtFkjyK1OYGhA5I9DKmJra4QxLL4jY0N+m7MiDmNgI1pm24LWkImLwlXCGXFWQ37rvfAUWvsstq6JrBJOovnQrsDH0fV7xvZYaCNXrwTFbPdOIa0d1hZvR/ZK9O0iJ17RGVIBEGDp075he8jDgItIa4f//JTFAEEligP6vsBQKI57YS5g4Ucm0ooEntsTUFSma8bd9AUCH5tNUbvEr4wFIndGZ0WFqtzZjpPRJIA6PMGQZ2xZSxyq1OFwhgKeJ0gGAKoP0ReZujSqJcP2jJYXuBfqOFzJkBc5YSFoxWxulmecuRZcvYOLjZ23cjaMsci/loPWZNiZ0QqMmK1y1mtjkYkL521iVuSLXpBKcVhhRoHI8fPkre+ZF/h6c8UoFhzLWODnQfUcVppR6ClI1czxR4HAxyBSo+j/M2OBh6GomCG/FroVilpB968YCtxfPQN/LnQZXE6nDwvdCVctgr4/MuQY94bWgeLmQjdXT89vCkRumudwdqEbqqfr53nGsFqR4wpdVT1dvigyZt48xZa0Kuv8SV7k9/0heau0MTfyVGjFqDxa5PMeRZb4h1bPuBdctcDJtXmB73YpMu+0IrtI5eCyIs81IVfQ5V3GvO2g1aK66B8W63leDJcDwQMM9SKf6uyqpRmX07N+4JOZSD3BkF8Y69FsIzRXiDgs+qvFHOOEeZGjWJ8FA18bAFcZolj/N0bmG9eF1nM4ykIeA79YBFlFiGLfmYwsGLlFkXNYhJ6/roysEkTdWWRgse3zMpxfjJ5j14NUgeI8hsjCxh2LXNQOes7YGpqeYidGYzts+zyHi9vDwMmLQlMT6fupBbYz2nZ5GS6O7aHn3aqSWIbVWmnFzBuH5TnsRR+sWLQRg6DJbdhqhUIb6c92glzpcRdpPhTimIWSc1i+JXirsRh8IP9+aD1IETTv/noggw/RaqzNRgxMDtL5TpIWo7H262uHA4qiAuhWd//GWotmJI+DSnLodtqnM4JZ8GPfuWKHAYA6FBcHYI5drn1nvPcW/aTX9xQVVGHTchttuc0m68wDAJlDAzMHAAusvdHWW6y/MCCoQlHkqxM0WJ0iV1w1AFBXK+hgdbWK/+YOVlA4IKIUAAAQSwCdASp1ANwAPlEijUUjoiEVS3WkOAUEoA1xjRkCSWbM/n/6fwzZp+yvO96HPMA5yf7heobzbPRh/WfUP/rXUq+gB5c3ss/2//q+mtqqHlX+3don+I8Mfxj5j+1flb/bfaXyT1p/tb+Y/vP7m+s3e38Xv7H8ovxu+wL8b/mv+Z3m0AP5z/SP9b/hvGj/z/Qz6x/7L7ePsA/kH9A/1f9m/cz4p/zP/D8W/7X/t/YB/lP9U/2/+B/Jb49P9j/J/579ufbd+hf4j/o/4f4CP5J/Tv9h/dPyX+dD1+ftv/9PdJ/WY+/dJsLB1HuRT/x3TH17FwqdOuTkds5MVEnJuPlnPZmh7v0dp51WVgsgoowydyLf5DSlNSCLpqu2m2nl5ATn0jOEWnMAd+vQYkyWNSgkCu1qhk51VY/qD8bQDlQNwKVCsSj2NFIDyaN+2BJ9HQ4Qdl+rYCwC18PJK2c1p/82118b1JIOnzLGgXaHpF1hvgV5Xl9ROjRLqq5Nsa7SsNJ0z/uYZUXWWMIEc0KI8MAiu9zXhZhO0qKvKBv5pYws7eTcNXxYBAIFE8Bu+qBsITzyHtFdNryV4yzm5K1YTXuR3GOimZQ/TRfF0MP+N8nANVP8qnpa03WBIbmeVBSRdMVI3RdEygx26sxb5S6vfxFSu0OeXwEUGTpToO2h3ZitqQA0mxHKJsRDVt+/AARH+RzmuDNFMzlK4apmC1oTwTfBWDfG7AqsrB9lBnm6dGLi1YIV1vwoLV4B9DfI965ptcdh3EmFLXBwS6S/+ruaXERvtMmxOgv7n5SKHFx05fXC8QAA/v5HgAM8W5t7+La4mC+7mE3BafCX8tKsCH683ovmAwGJI+lHFTDE7yY/mGBY2KdL3kLala7gByV2iGvcN9l8by6Ym2yDAXssB0RL9o2P806l1B7SGE/NfiDXSloHIDyZOzea8lyqdJOMzoIHAZCJeQXDFd2JpJKcPRIqb+9lTm5PHAxqQfqdLnZ2ywrgCttiDdQzoOIgZoN3hyS8CAG3zlUHltB2dWsVjeI49K6SV1FwEig55XfuQOPMmNIcfW0wcQt4ihpEkIpg+HidufEAEkwYUpdtYc9vlXuY45StTLBxSbcQIRb/4QZNRqjTZzp/xHfzw/x62vlqW+2jz/chNJ/cXVcuFKb+cAVdyR3EYkkdbRKJL+36Q7JGOY/2vdcOa7mPubAgiaXhG0PML6y9CYvs05ncTWNEyRA89TcsriPKGsWWfRqUfDBruGXllTzibVmPhJibOe6iKlbnyQqeJBgxFpyCK1YGqIlQaSunPS0vDcp/wTHVFCRODyAbEaT4BFTA0SGe/Ex9lSHe6vqZil81uvpU19pcmTqVGHIUFQTbVEE6B21+Fj+AdzJrpvq8al7PhQi4sjYALxE2e3sAP3zjOylYiCw1htlK2zKi0PIDfPMS9sPaGb0LAxr7OuF0jNoc3u12TpTdi4Yp4KY0kNjWV1KdfaWa/Dy/p2oBfE0Qn7gRPCp5GCB3w/bT3zGx/Wp+VojpRxAOrkhssqpfAltv8z/CTjKXMH9KUkAsqyFCqFiFwgagyhnXVCctpI4zHt2pUaqK4XeHEAoLM3yEP4lAkDVDo6zMWc8dOA8XVVmC2S/4KPwr0tsftgjdaFUijQbj3NfmlFQhay35Gk/xHSU4bXx/OlmoLKpMnp+aweAss9EURCWkCb910+s8qdkB3/Hin9vKtiyIRHWGQ71ytFJBcXFm4kfFQ64gf/9E3vVAuzvgTBFE3FqMWxUAKn8QmbJTEfrKL1OjKGOlb4BKhaKUzVvYhhWpEof+KjpCfE58EuLPUGpEQXZF0y+i8r9MOC9WzbR33EaNXMOjrOPl0lPWK3KsMMRBBzA/RnoyDaxO3dHesKvlIz+h1y4w2ZjnZsw/h/kcppjybTUE6/r5FweIAy8z2M8vVZXltevndM1jwFJQ48DLxj6fKuRtqbAPUDKNn72EydCPWp4DezElnONVKimLGPDjTh2xKG98Zaq9UkqQuOw5lia36M7HaOZiRLOPvDmD6cdndC7u1Xo8F2vh/j3GQTrlNxmjxvC8rgHA7lJN3+MX6uNx2or/mBLMAkOeM0YCZrALIRn0GVpnXvbaQHCnJ+LndaXnIckzZxf658/SW9PS+cChofxSyEsfddlqQ3YiwwySvmlTm3NcR9TIrd/iqeMAnfY9ntEURdv99YOCeZx7pPjLVFYIH7uOZ9yBX7uejnOadFnqtphNRA6sifmof5D9eKKwmQlucTbgRdJREhP6i377TvNhUABeArRwWMGuef/o3c8ubwGP89f52FeQF7xTFmt4akjZXR5es5PSkI+QHJe6vplB+O6eN2ECKPRCXQ4Bqjy2aMlASKs9/32gP6YErwLwQZR2Pn7nX7FGWXhbXgtJon5gns64YKTTl7VNUpJyh31+fNcmC1Iw6/x0Hj1m1uJfkGjqdOfAOq2JRjKZdLqkSnUmMmUb4vqNMx2lGuf41nOiZtu9Zds+XEcV3Ehf5b7JofHUkx/Hmy1rQeKjj9AlEdPcsThx43SLQALjhtMDxz2AlsMIVIgT4pzPRS/qwvOLkeZNibUOC+SV8/jAAYOxU7a11yq7ptJctz4MeCGYPZv3NUKGEAt8q3TU1IBYZuAqCi0aDzR+N1dvFmMNRNE+8CvwPsHEYQztL1C/tSqmt8ZE+/FS7LOkedEzxciQMzsBpXbf0JDC4Xjs+lgWsVNdof+TgpsBf1vRMIsIv1DZECpskOl+qI/TCin8JSl8Dp6jfkOlVsxv8ZkNurv4maGG0QndX42d0MGVPcCirCybmjaEO8n6I3A4srIMc3/WGdaCo2D14lacmRrf3VdbefZ2gMU4HYaYAZ3beIIIVgLUEJzH6GSkrBjRMl7Riyh6DqVnZrwPAvagjUApcugxQ0UHAZn5Ud9H/MFC0tNk2q+vPjfA/cVUuv78tiI9l3i7j7TBHkibGE8I7c+CQqSPT+du8u4zmRJBwa+IYWhZsAwe+/1LIND1gnbw7sO42CXfk02qXKwhyNBZTWimrSwE1gUzOA44blX0ex0RT/+rfK8yzf0SgjuB/fzIuNLez4d4i1EgpySD3dw7w3pec2fAQ7Temy02a7b0C7dowFrOO/Ph8xUM+uPv/4RkLHw8ZS5inw1duFtX3bl2Mgr1hjE/yMfubs5RjGF+Jr/LANp537eoIXXIxYH4HGM6MCS7hbdywOV/CegdsJ94Ya6yD/p+zughyLlE3ty+lKt6g2i4gIw2zpUQp/AQbI11WJJLj8fkhOJS6GTJ01IW0e8oiD1QUuZ8wmaus9WofbwqVamiW6UnY/g90NBeF0DonjnbkjTu5A4vYy8ruAFTwX65aFMGaCXXdw7IehIdkAD3+K+eVDuObmWCWC2ZemzgkTRnVDzgNBRXtGWDymz1HlcvmegH/rhqNURgfoQXU/Z4ax6rn1VRevKHi1Wiu2OuQ+hC5Ze3Du4Vb2HoGC6wD7x79PQx2p1C/CQqrb5oy2i0ewKsZWxWfebBrk3GY0oCgbyB2dzMrEp/9XmjBv5hRIbR8MfVNBsHU4XxzHVPTcKzQKM3MT4uc/6Srow0oMeJxYAPKNraeLsHODGG5rtzcfDGazRkEvE8v8JvhXnzvn2ArnrfIPRvcNcP/U5eMa+O+HJdKGvAT2kIGV7KziOaaumZTM81Id/U828O0+qHQMyrF8UUuRjdSMH3ZlwrKdW7WC8mII2B1FxzgwvJhwnskwb3X3sUI13tZihjjs9/14kJ7/1ziB7Q0gPbohGv0fGMI7YzCOK3mwWgnx6fHNo9qqqDS/nIBZIXYrRtrNfUrqTKvsRnuzTo7EogH65eNuBOWEQ6JExgrBB9QlSMCK9bIQ2SAf20PHof0mQt7BjzDiu+2TVGKlhAWX0sXF1E8c1QYY6QrbFunEgZ9W1R6FvR4NWRoqS+UOAVfpAmrt6V8llixeEuIsv7hbioXlOkoPk5w68TMGXGi5OIAH2ou+JGol0H5RYUfU4Rj7hW9OB6oQLPKRBm9p+Xg0SQ+OvU/MeXYG0opqyJsl/3S6NX8MLfdJkyCEmsHGIkGk6H6kGIPjTZGVkYQ+2AKDQnZUm3gyp1b/4oCSSQYutGAGvuGs29ETi4xQlDOUKnJV1I8qIbjhvcUufSFEO8H+o1W0ezTww5j/ic1aG/AY7NnV6mjiRG6G9xcVFQ+N1N6+qtBmCAXQbM1iaNe3i4WVMz8WvLfJ/qp10ji+F8P7gyi9Lp6ZXHY3o/L5evN7B5fRDEU5FaKqvKG2ybQZwVjAVbEp7VKws7vOb8PZ9Hq+xfmGL63F1qsYQHuUP3KD4jjjVga+uJXKGMyroV6DC6lwV0X+XPO0ckFZwQNTVt8HkZOtxvv30qqiL3pZc//NddVyrTVBmznW3RygWle/9Vx6tbaz+df+uQh57jhBZ/7qL6yk9CG2y4GSx0iDH9ZAdwMc2Bunpixa4bXXnjUV7Ew1bEmh4QaAr+t8+P6FZL4AjjK8Ndk9yu42xxyONP3HWgUfA3LkeAm70B5xHMJ/e/UkyFz1zaCd5xGPAcNUWcgkNsOk7m6Zh5+rpVxvP3Dtn65527YNqWCJ4cr+XnRa3NlNE5SC2oreDLH+MBflEcSu3k8oS+t2K0RgpMfpCHjuXo7MrUkV4T4OGlyn6YwRsWu4GoovpPKyizDqR8oBye9K9O2EUy0d9GZZz9mIlJmBzg1qPFVSLzbfo0q8iisAKRxZzSUHnPNoq23HrLaWaXVghuebYkd91NNy9QcFtu5ephGOgwJS5igauPXAKevEkjk1mFuWTwlZmYfbYCz90+PFnveBQwS+rSv8eH8hduC9OyjXrcQfWrgHCRRCbfsz1g++kmGUj4T366pUiO5lwmQdrukKJ6vxJt9U+ekZvYTPJfa0aCkA+YW/wLrsfZgTuVprBW5dyARvzvMtOl01lHOiJhqkynUi+gGQCeLzurJvLx/i9p2dXJt3BnjlUi3GwDd+dETGDwZ5KktElLJsNt7Wx117FduWEFbxoY7auQBQ0w6ZevVqrzZn0XQGUNdSNAw26TTvsA4wWV/PlhTXUC+AaJlri4TYu20GHzSBKXF0j2T2+wII3GzJPKj1Q7DmM3Ww+nKHvPe5pcov5FxbKSNsHK+d5hLK60wkTlx+qek7ZmxfDxS9IluO27nv5zisSL2xo8zzw/B+i13adZ/QbhTHIF8hcVIQjB9zFbnbUg2swag1+vqinTi0jsSC125uQmVZzp1vzQQ7k38iPQCFpCaXdffVVrs34wI4g8S3cCb1GK3su9Y6Dcz5zycMMabcHzWKsVadE3ka4j6snvOit3+rEMs27dWk+pAspdMKPJEbkhytDGwRIfad6kBag9ABqKl9ZgV3CxFL6CYV4W07Oag2TpVKss2fbuwLvU0WsqX3ef4ZMCPhpkHm6ZSTjqbHPw/s+EULWiuwnQr8fJFz75044RpULTyuT7MDK7QKB0lk6w4txMxuNB0mJaO3LMvlQiYCDtIK42HsPLmeE3OMQM7p+tB0CLA/w/IY/w7hKsD93jBVEo8MRfsYP8Q37pvQoVNtodta6nHNjBGswBJsVT2SCFZ4azPXuZiYMCmlZw3PC9HHVHYDe7ooXz9u3QSbQQe9dLkOO4oBDh66C3bHJGuE7DEDlifaseyDzGXPbES4dUtONL+9gVOHWtfZEuFnJmKwfzHmUtik7og0CqWZBJUGl6i20bIi1BcTvUB+9mJNZaNLgscgHGpFgg9ye1VFkOEoDzav3AU5gg5ltC1zMNsdTImVT/2jkTnBeojC+VjxCWqj2N5Q3qDpFW/DO6vb/Gjg9++g1y9TJ6aNiTSUYqJSq6MErxI4n1uK4B16mbN8tYguSAe2aiG8eY5/ydZ510yxfNr0nxIuBORI03rUFr8OR4AEuCEJKhTBfCXPIyvEfWuXwEpvb/9v1hTtjhekY/736RSWxioE8ByTwtDBSI+isxPZ+nss5+hqL94J1HZWtl3lJDzeoMBbcfIAxWmwercexn72x5LzNhRftP0Fv6+kthIEozGF2yBypu7isoNbz8Jd5ufRywFXFBzIhpZHebZOiSIA5qshoD12f2cKq6OG9PoU2W8HR+sdCpIp4kznLjBqv5FhZe42khtFLM5tG+5CJnGyiAFWm3YtIn9gsy7epdv5ky8NytwyXfQDhTi/OX+JA68VGaKuNNsUJqFbdwcbUGPfDz19Jzw7BJKJHqB6q5t0iTLJmnWRPIiA8Y+B4LgTKzd9RkGJzb4bBk66VUhoqymIBtdAznYSfG+BzVg4za9mRFGurbZ2iojmb9PCDSJJqP01aEAAib0fS13KL0pYWYZ5cDLjt+Pk34/B2b/xS+jnPy93wRM1p855Ax2+Jhlh4kq2bnQbhcSTN3tV1nJeI4pbh7mW7UcEjplTzBIl4LR4zWmsPzM3QAUZITKaCyMvhKQeVm1iU8B7Sf5kinfVzQn6+0qX9ncihbwQArdYkk6BBKbi26VJkfOap/XRhqe9earqg0APJU66qITzMBeM1Je7XAahPuz2JnZV+01vJ4WY/6wI3LgeOPugVqEMail15U812wmVY1RA98mLpYhCRmP/Udy2WFm1kd4RCuGS3I+y6kIC88th4Q6Od9po/ay2GOEYvijuoRJ0AFr04Ye9l1RjBxwJ0igkv/Jln2gU9y2bFUATuK56ucQhYNrXcFm6PAVJJ2cZHP6hxVtos5rD9ra2guTsj7FdAE/8n2vHLMzOsLUptXQYsO+dm//mA2OHv4R/x+75WB2/pN09E1ijv5Aw91lwNSmy1B6oaMYzRQvAkenBGsW3w5NU4ABw2MQuP/9TE87XkKpAl60OJjhd73fqpARP2betkOCyI/8ardN7ELKnFPK7l4F6zumWodAlR6uxdVjKUx+mn7+vKeworGdnxb5l9tuUOBRI3Jy8kzvyJuWgPOt6MrJHefiY8+xqolTakJH1Oep9MgsQ+1c0WGRRVZjkhbH9oKyMe/cVSuFGHqIOylsi/brJvaNdTWUxodnj08SyeJskyAUrMX6NHoDAAAAA==", "cam2": "data:image/webp;base64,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", "cam3": "data:image/webp;base64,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", "cam4": "data:image/webp;base64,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"};

  function mountCameraPose(root, tool) {
    const isTilt = tool.id === 'head-tilt-quiz';
    const qs = [
      { q: 'Thủ đô của Việt Nam là thành phố nào?', opts: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Huế'], a: 0 },
      { q: 'Một tuần có bao nhiêu ngày?', opts: ['5 ngày', '6 ngày', '7 ngày', '8 ngày'], a: 2 },
      { q: '15 × 4 bằng bao nhiêu?', opts: ['50', '60', '70', '45'], a: 1 },
      { q: 'Nước sôi ở nhiệt độ bao nhiêu độ C?', opts: ['90°C', '80°C', '100°C', '120°C'], a: 2 },
    ];

    const posePresets = isTilt
      ? [
          { id: 'left', label: 'Nghiêng đầu TRÁI', img: POSE_CAM_IMGS.cam1 },
          { id: 'right', label: 'Nghiêng đầu PHẢI', img: POSE_CAM_IMGS.cam2 },
          { id: 'up', label: 'Giơ 2 tay', img: POSE_CAM_IMGS.cam3 },
          { id: 'nod', label: 'Dang ngang (chữ T)', img: POSE_CAM_IMGS.cam4 },
        ]
      : [
          { id: 'both_up', label: 'Giơ 2 tay', img: POSE_CAM_IMGS.cam3 },
          { id: 'left_up', label: 'Giơ tay trái', img: POSE_CAM_IMGS.cam1 },
          { id: 'right_up', label: 'Giơ tay phải', img: POSE_CAM_IMGS.cam2 },
          { id: 't_pose', label: 'Dang ngang (chữ T)', img: POSE_CAM_IMGS.cam4 },
        ];

    let idx = 0, score = 0, locked = false, stream = null, rafId = null, landmarker = null, started = false;
    let holdIdx = -1, holdSince = 0;

    root.innerHTML = `
      <div class="gv-pose-page">
        <div class="gv-pose-topbar">
          <strong class="gv-pose-topbar__title">${tool.title}</strong>
          <span class="gv-pose-chip" id="gv-pose-prog">1 / ${qs.length}</span>
          <span class="gv-pose-chip">Điểm: <strong id="gv-pose-score">0</strong></span>
        </div>

        <div class="gv-pose-main">
          <div class="gv-pose-qbox">
            <div id="gv-pose-q" class="gv-pose-qtext"></div>
            <div class="gv-pose-pill" id="gv-pose-fb">Nhấn Bắt đầu để bật camera nhận diện tư thế</div>
          </div>

          <div class="gv-pose-arena">
            <div class="gv-pose-col" id="gv-pose-left"></div>
            <div class="gv-pose-cam">
              <video id="gv-pose-video" autoplay playsinline muted style="display:none"></video>
              <canvas id="gv-pose-canvas" width="380" height="440"></canvas>
              <div class="gv-pose-cam-status" id="gv-pose-status">📷 Đang chờ bắt đầu...</div>
            </div>
            <div class="gv-pose-col" id="gv-pose-right"></div>
          </div>
        </div>

        <!-- Start / How-To-Play Overlay matching giaoviendoimoi.com -->
        <div class="gv-gs-overlay" id="gv-gs-overlay">
          <div class="gv-gs-card">
            <div class="gv-gs-icon">${tool.icon}</div>
            <h3>${tool.title}</h3>
            <p class="gv-gs-sub">Chế độ camera — Tạo dáng</p>
            <div class="gv-gs-rules">
              <div class="gv-gs-rules-title">Cách chơi</div>
              <div>📷 <strong>Camera nhận diện tư thế cơ thể</strong>: Đứng cách camera ~1m, ánh sáng tốt.</div>
              <div>🧍 <strong>Mỗi đáp án gắn với 1 tư thế</strong>: Xem hình mẫu trên từng ô màu và làm theo.</div>
              <div>✅ <strong>Giữ dáng 1.5 giây để chọn</strong>: Thanh tiến trình đầy sẽ tự động chốt đáp án.</div>
            </div>
            <button type="button" class="gv-btn gv-btn--primary gv-gs-start" id="gv-gs-start">Bắt đầu</button>
          </div>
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
    const overlayEl = root.querySelector('#gv-gs-overlay');
    const startBtn = root.querySelector('#gv-gs-start');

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
      }, 1300);
    }

    const themes = ['blue', 'red', 'green', 'amber'];
    function cardHtml(opt, i) {
      const p = posePresets[i];
      const isRightCol = i >= 2;
      return `
        <button type="button" class="gv-pose-card gv-pose-card--${themes[i]} ${isRightCol ? 'is-right' : 'is-left'}" data-pose-opt="${i}">
          <img src="${p.img}" alt="${p.label}" class="gv-pose-char" />
          <span class="gv-pose-ans">${opt}</span>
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
      progEl.textContent = `${idx + 1} / ${qs.length}`;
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
        if (dx < -0.06) return 0;
        if (dx > 0.06) return 1;
        if (lw.y < ls.y - 0.12 && rw.y < rs.y - 0.12) return 2;
        return -1;
      }
      const lUp = lw.y < ls.y - 0.1;
      const rUp = rw.y < rs.y - 0.1;
      const spread = Math.abs(lw.x - rw.x) > Math.abs(ls.x - rs.x) * 1.9;
      if (lUp && rUp) return 0; // Giơ 2 tay
      if (lUp && !rUp) return 1; // Giơ tay trái (bên trái màn hình gương)
      if (rUp && !lUp) return 2; // Giơ tay phải (bên phải màn hình gương)
      if (spread && !lUp && !rUp) return 3; // Dang ngang (chữ T)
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

        if (landmarker && video.currentTime !== lastT && !locked && idx < qs.length && started) {
          lastT = video.currentTime;
          const now = performance.now();
          const res = landmarker.detectForVideo(video, now);
          const lm = res?.landmarks?.[0];
          if (lm) {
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
              const pct = Math.min(100, Math.round(((now - holdSince) / 1500) * 100));
              posePresets.forEach((_, i) => {
                const f = root.querySelector(`#gv-pose-fill-${i}`);
                if (f) f.style.width = `${i === detected ? pct : 0}%`;
              });
              setFb(`🎯 Đang giữ "${posePresets[detected].label}" (${pct}%)...`);
              if (pct >= 100) submit(detected);
            } else {
              holdIdx = -1;
              posePresets.forEach((_, i) => {
                const f = root.querySelector(`#gv-pose-fill-${i}`);
                if (f) f.style.width = '0%';
              });
              setFb('Thực hiện tư thế giống hình mẫu trên ô đáp án (giữ 1.5s)!');
            }
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    startBtn.addEventListener('click', async () => {
      started = true;
      overlayEl.style.display = 'none';
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 480 }, audio: false });
        video.srcObject = stream;
        await video.play();
        rafId = requestAnimationFrame(loop);
        statusEl.textContent = '⏳ Đang nạp MediaPipe Pose (AI cục bộ)...';
        const vision = await import('./ai/vision_bundle.mjs');
        const fileset = await vision.FilesetResolver.forVisionTasks('./ai/wasm');
        landmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: './ai/pose_landmarker_lite.task', delegate: 'GPU' },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
        statusEl.textContent = '🟢 Camera & Pose AI sẵn sàng';
      } catch (_) {
        statusEl.textContent = '⚠️ Không mở được Camera / Model AI (vẫn bấm chọn đáp án được)';
      }
    });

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
