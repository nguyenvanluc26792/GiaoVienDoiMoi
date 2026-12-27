import os

root = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(root, 'styles', 'main.css'), 'r', encoding='utf-8') as f:
    css = f.read()
with open(os.path.join(root, 'data', 'tools.js'), 'r', encoding='utf-8') as f:
    tools_js = f.read()
with open(os.path.join(root, 'scripts', 'engines.js'), 'r', encoding='utf-8') as f:
    engines_js = f.read()
with open(os.path.join(root, 'scripts', 'app.js'), 'r', encoding='utf-8') as f:
    app_js = f.read()

html = f'''<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Giáo Viên Đổi Mới — Bản Offline Tùy Biến</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎓</text></svg>" />
  <style>
{css}
  </style>
</head>
<body>
  <header class="gv-header">
    <div class="gv-wrap gv-header__inner">
      <a href="#" class="gv-brand">
        <span>🎓</span>
        <span>Giáo Viên Đổi Mới</span>
      </a>
      <span class="gv-badge-offline">100% Offline · Không cần đăng nhập</span>
    </div>
  </header>

  <section class="gv-hero">
    <div class="gv-wrap">
      <h1>Các Công Cụ Dạy Học Tương Tác</h1>
      <p>
        Project offline độc lập chuyển đổi từ cấu trúc giaoviendoimoi.com — loại bỏ hoàn toàn Firebase, quảng cáo, đăng nhập và trả phí để bạn tự do chỉnh sửa, mở rộng chức năng.
      </p>
      <span id="gv-count" class="gv-badge-offline">27 công cụ</span>
    </div>
  </section>

  <main class="gv-wrap">
    <div class="gv-toolbar">
      <input type="search" id="gv-search" class="gv-search" placeholder="Tìm công cụ, trò chơi (vd: Gọi tên, Dò mìn, Rồng ngủ, Flashcard)..." />
      <div class="gv-pills">
        <button type="button" class="gv-pill is-active" data-cat="all">Tất cả (27)</button>
        <button type="button" class="gv-pill" data-cat="camera">Tương tác Camera (5)</button>
        <button type="button" class="gv-pill" data-cat="game">Trò chơi Lớp học (13)</button>
        <button type="button" class="gv-pill" data-cat="utility">Học liệu &amp; Tiện ích (9)</button>
      </div>
    </div>

    <div class="gv-grid" id="gv-grid"></div>
  </main>

  <div class="gv-modal" id="gv-modal" aria-hidden="true" role="dialog" aria-labelledby="gv-modal-title">
    <div class="gv-modal__backdrop" data-close-modal></div>
    <div class="gv-modal__dialog">
      <div class="gv-modal__head">
        <h2 id="gv-modal-title" style="margin:0">Công cụ</h2>
        <button type="button" class="gv-modal__close" data-close-modal aria-label="Đóng">×</button>
      </div>
      <div id="gv-modal-stage"></div>
    </div>
  </div>

  <script>
{tools_js}

{engines_js}

{app_js}
  </script>
</body>
</html>
'''

out_path = os.path.join(root, 'index.html')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(html)

print('Bundled standalone index.html:', len(html), 'bytes')
