# Hướng dẫn Deploy Cây Thông Noel để gửi link cho bạn 🎄✨

Thư mục này đã được chuẩn bị sẵn dưới dạng **trang web tĩnh** (`index.html`, `style.css`, `app.js`, `assets/`), có thể mở mượt trên cả điện thoại lẫn máy tính.

## Cách 1: Nhanh nhất (10 giây, không cần code/Git) — Netlify Drop
1. Mở trang: https://app.netlify.com/drop
2. Đăng nhập miễn phí (Google/GitHub/Email).
3. Kéo thả **cả thư mục `testxam`** vào khung upload trên web.
4. Đợi vài giây là có ngay đường link `https://....netlify.app` để gửi cho bạn ấy!

> Mẹo: Trước khi kéo thả, bạn có thể xóa hoặc giữ nguyên file `christmas_tree.py` đều được (trình duyệt chỉ chạy `index.html`). Nếu muốn gói gọn chỉ gồm web, bạn chỉ cần chọn `index.html`, `style.css`, `app.js`, và thư mục `assets/`.

## Cách 2: Vercel (Miễn phí, link đẹp)
1. Nếu có Node.js, chạy lệnh trong thư mục `testxam`:
   ```bash
   npx vercel --prod
   ```
2. Hoặc đẩy thư mục lên GitHub rồi vào https://vercel.com/new → **Import** repo → bấm **Deploy**.

## Cách 3: GitHub Pages (Miễn phí)
1. Tạo 1 repository trên GitHub (ví dụ `christmas-tree`) và push code lên.
2. Vào **Settings → Pages → Build and deployment**: chọn **Deploy from a branch** (`main`, `/ (root)`).
3. Đợi ~1 phút là có link `https://<username>.github.io/christmas-tree/`.
