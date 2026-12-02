# Nếp Giấy · Đi bộ qua Hà Nội bằng giấy

[English](README.md) · **Tiếng Việt** · [简体中文](README.zh-CN.md)

![Nắng chiều qua dãy nhà phố bên Hồ Gươm, phía xa là Tháp Rùa](docs/media/hoan-kiem.jpg)

Bắt đầu ở bờ Hồ Gươm. Qua Hàng Trống, rẽ vào phố Nhà Thờ, anh sẽ thấy hai tháp chuông nhô lên sau mái ngói. Lúc về có thể ghé xem một ván cờ tướng, đứng cạnh gánh hoa hoặc gọi xích lô đi chợ Đồng Xuân.

**19 địa danh · Chơi bằng tiếng Việt hoặc tiếng Anh · Hỗ trợ bàn phím, chuột và cảm ứng**

**[Chơi ngay](https://dankezo.github.io/nep-giay/?lang=vi)** · [Tải bản chơi](https://github.com/dankezo/nep-giay/releases/latest) · [Nguồn lịch sử từng thẻ](docs/FACT_AUDIT.md) · [Kết quả kiểm thử](https://github.com/dankezo/nep-giay/actions/workflows/check.yml)

## Con dấu đầu tiên

Chọn Tháp Rùa trên bản đồ. Điểm nhận dấu nằm trên bờ, nơi nhìn ra tháp. Khi lời nhắc hiện trên đầu nhân vật, nhấn **I** để đọc và đóng dấu. Tuyến đã chọn vẫn còn trên bản đồ nhỏ khi rẽ vào ngõ. Hộ chiếu được lưu trên trình duyệt đang chơi.

| Thao tác | Phím hoặc cử chỉ |
| --- | --- |
| Đi bộ | WASD, phím mũi tên, cần cảm ứng hoặc chạm nền đường |
| Bản đồ và danh sách địa danh | **M** và **L** |
| Đọc thẻ | **I**, **Enter** hoặc chạm lời nhắc |
| Cẩm nang và hộ chiếu | **B** |
| Đổi góc nhìn, gọi xe, về hồ | **V**, **C** và **H** |

<p><img src="docs/media/nha-tho.jpg" width="49%" alt="Hai tháp chuông Nhà thờ Lớn nhìn từ quảng trường"> <img src="docs/media/duong-tau.jpg" width="49%" alt="Những quán nhỏ lên đèn dọc phố đường tàu"></p>

## Chạy trên máy

Dùng Node.js 24, npm và trình duyệt có WebGL 2. Bước dựng bản phát hành cần thêm Python 3. Trong thư mục dự án, chạy hai lệnh sau rồi mở địa chỉ Vite in ra.

```sh
npm ci
npm run dev
```

Thêm `?lang=vi` hoặc `?lang=en` để chọn ngôn ngữ. Thử `?style=swap-test` để xem cùng khu phố dưới dạng bản vẽ lam. Để đưa game lên web, chạy `npm run build` rồi phục vụ nội dung trong `dist/` qua HTTPS. Nếu tải ZIP bản chơi, giải nén, chạy `python -m http.server 8000` ngay cạnh tệp `index.html`, rồi mở `http://localhost:8000`.

## Thành phố được dựng thế nào?

![Mười hai mẫu nhà Hà Nội, từ hiệu vải cửa gỗ đến cửa hiệu kính bốn tầng](docs/media/hanoi-townhouses.jpg)

Các dãy phố dùng 27 mẫu nhà. Ở Hàng Đào, cửa tiệm sát lối lên gác của gia đình, sau lớp mái ngói có sân lấy sáng. Phố Nhà Thờ xen những mặt tiền thấp để khi rẽ vào vẫn thấy hai tháp chuông. Các căn nhà được dựng theo kiểu kiến trúc quan sát ở Hà Nội. [Ảnh và ghi chép của Cục Du lịch Quốc gia](https://vietnam.travel/things-to-do/5-ha-noi-cafes-architecture-enthusiasts/) · [Tư liệu gạch thông gió của VTN Architects](https://vtnarchitects.net/bat-trang-house-pe191.html)

![Hàng Đào và sân Nhà thờ Lớn trước và sau khi thay vật liệu mặt phố](docs/media/street-surfaces.jpg)

Nhìn xuống phố Hàng Đào sẽ thấy hạt đá chìm trong nhựa, hàng đá thoát nước chạy dọc bó vỉa và những phiến đá lát so le dẫn vào sân. Piano khẽ đệm dưới tiếng chân, còi xe và tiếng đóng dấu hộ chiếu. Trên điện thoại, xoay ngang để nhìn rộng hơn hoặc chọn **Chơi dọc** ngay màn hình đầu. Bốn ảnh vật liệu mặt phố được tạo bằng [mã dựng chất liệu](tools/print-street-stock.py), dùng NumPy và Pillow.

[Xem cùng mặt hồ, mái phố và đường tàu trước và sau khi đổi ánh sáng.](docs/media/lighting-study.jpg)

- **Đường đi.** Thuật toán A* tìm đường trên dữ liệu OpenStreetMap đã lưu. Mỗi cạnh giữ số mét khảo sát riêng với chiều dài hiển thị. Nhờ vậy có thể nới sân Nhà thờ Lớn và vẫn chỉ đường theo mét. [Quy trình dựng bản đồ](docs/WORLD.md)
- **Hình ảnh.** Three.js dựng mặt tiền gấp, lá giấy và mái ngói in. Trên hồ, một lớp màu bám theo đường bờ và những nét sáng đứt đoạn tạo gợn nước. Công trình bắt đầu dựng từ khi người chơi còn trên đường dẫn vào. [Hợp đồng gói đồ họa](docs/STYLE_PACK_SPEC.md)
- **Tư liệu.** Từng điểm có tọa độ, thẻ Việt–Anh, mốc lịch sử và nguồn tra cứu. Khi trình duyệt chặn lưu trữ, hộ chiếu vẫn dùng được trong phiên chơi. [Dữ liệu địa danh](data/facts) · [Thêm một địa danh](prompts/ADD_LANDMARK.md)

## Kiểm tra một thay đổi

```sh
npm run typecheck
npm run lint
npm test
npm run check:styles
npm run build
npm run test:e2e
```

Kiểm thử trình duyệt mặc định dùng Chrome. Để dùng Chromium của Playwright, chạy `npx playwright install chromium` rồi đặt biến môi trường `PW_CHANNEL=chromium`. Lệnh `npm run check:facts` mở các trang nguồn để đối chiếu nội dung.

## Ghi công và hợp tác

Dữ liệu đường và mặt nước © cộng đồng OpenStreetMap (ODbL). Phần chuyển động giấy dùng mã papercraft của Shikhar theo MIT. Để trao đổi về học liệu hoặc xin phép dùng lại hình ảnh gốc, anh có thể mở một mục trong Issues. [Ghi công và giấy phép thành phần](LICENSES.md)
