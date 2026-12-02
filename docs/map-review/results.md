# Nghiệm thu bản đồ đi bộ

Hồ Gươm là điểm xuất phát và là vòng đi bộ trung tâm. Từ bờ tây, phố Hàng Trống và phố Nhà Thờ dẫn vào sân Nhà thờ Lớn. Từ bờ nam, Hàng Khay và Tràng Tiền dẫn ra quảng trường Nhà hát. Tại Ba Đình, người chơi có thể đến trước Lăng từ hai đầu quảng trường rồi đi tiếp sang Đoan Môn hoặc Chùa Một Cột. Cùng một mạng đường phục vụ người đi bộ, chỉ dẫn, bản đồ nhỏ và cẩm nang. [Đồ án và nguồn địa lý](../map-design.md) · [Sơ đồ đường và các khu](after/plan.svg)

## Đo trên bản đồ

| Phép kiểm | Bản trước | Bản mới |
|---|---:|---:|
| Nút / đoạn đường | 326 / 344 | 82 / 108 |
| Vòng độc lập của mạng liên thông | 19 | 27 |
| Đi được tới điểm nhận dấu | 19/19 | 19/19 |
| Thời gian đi giữa hai địa danh, trung vị | 66,458 giây | 16,642 giây |
| Cặp xa nhất trong 171 cặp | 187,007 giây | 37,139 giây |
| Cặp vượt 40 giây | 128 | 0 |
| Ô 8 × 8 thiếu cảnh vật và mục đích | 26/753 | 0/149 |
| Cặp đường biên mái nhà phố giao nhau trên mặt bằng | 4 | 0 |
| Vị trí cảnh tĩnh đã đặt / nhà phố | 4.494 / 929 | 1.352 / 104 |

Tốc độ dùng để quy đổi là 3,35 đơn vị/giây. Các số trong bảng giả định người chơi biết hướng, đi liên tục và theo tuyến trong game. Hai bản có diện tích khác nhau. Trong bản mới, cặp xa nhất là Ba Đình – Bảo tàng Lịch sử Quốc gia. Khi chỉ còn đúng một tem, vị trí bất lợi nhất trên tim đường cách tem cuối 39,772 giây. Trên 3.945 điểm đất đi bộ lấy mẫu theo lưới một đơn vị, cực đại là 39,995 giây. Người dừng chụp ảnh, chọn ngã rẽ hoặc đi vòng sẽ mất lâu hơn. [Ma trận trước](before/route-seconds.csv) · [Ma trận sau](after/route-seconds.csv) · [Số liệu chi tiết](after/measurements.json)

Đã kiểm tim và hai đường song song cách tim 0,16 đơn vị dọc cả 108 đoạn. Cả 19 vị trí đọc thẻ đều tiếp cận được. Bộ kiểm tra tìm thấy 0 giao lấn giữa các dấu chân cảnh vật được đăng ký, 0 vật tĩnh lấn đường trong phép đo, 0 mái nhà phố lấn vào lô di tích. Kiểm tra nhịp khám phá trên tuyến cho khoảng xa nhất giữa hai điểm đáng chú ý là 7,663 giây. Cả 82 nút có ít nhất một mốc hoặc biển gợi hướng, 41 ngã rẽ có ít nhất hai. Phép thử tầm nhìn xét khối công trình và mái nhà. Tán cây, tiêu cự, chuyển động gấp giấy và hướng người chơi đang quay vẫn ảnh hưởng đến hình thực tế. [Bản đồ nhiệt trước](before/empty-cells.svg) · [Bản đồ nhiệt sau](after/empty-cells.svg)

## Duyệt hình tại 19 điểm nhận dấu

Ảnh lấy từ bộ dựng Three.js đang chạy, ở giờ chiều. Máy tính dùng góc phố 1200 × 740 và cảm ứng dùng khung ngang 844 × 390. Mỗi hàng so điểm đứng nhận dấu của hai bản. Những điểm đã chuyển chỗ có tọa độ và hướng máy mới. Năm cột lần lượt chấm lối đến, sân đón hoặc điểm nhìn công cộng, bối cảnh xung quanh, tính liên tục của mặt nền và tỷ lệ. Mức 4 nghĩa là đọc được trong lúc chơi nhưng còn chi tiết thô. Mức 5 nghĩa là nhận ra ngay, có quan hệ không gian rõ trong khung chụp. Đây là điểm tự duyệt của nhóm dựng. [Toàn bộ ảnh trước](before/contact.jpg) · [Toàn bộ ảnh sau](after/contact.jpg) · [Góc rộng trước](before/overview.jpg) · [Góc rộng sau](after/overview.jpg)

| Địa danh | Lối đến | Sân | Bối cảnh | Nền | Tỷ lệ | Nhận xét từ góc chơi | Ảnh trước / sau / cảm ứng |
|---|---:|---:|---:|---:|---:|---|---|
| Tháp Rùa | 5 | 5 | 4 | 5 | 5 | Thu trọn đảo, bờ lát và khoảng nước giữa người xem với tháp. | [Trước](before/thap-rua.jpg) · [Sau](after/thap-rua.jpg) · [ĐT](after/mobile-thap-rua.jpg) |
| Đền Ngọc Sơn | 5 | 5 | 5 | 5 | 5 | Cầu đỏ nối rõ đường bờ với cụm đền trên đảo. | [Trước](before/ngoc-son.jpg) · [Sau](after/ngoc-son.jpg) · [ĐT](after/mobile-ngoc-son.jpg) |
| Nhà thờ Lớn | 5 | 5 | 4 | 5 | 5 | Hai tháp và bậc chính diện kết thúc phố Nhà Thờ. Một sườn khu nhà vẫn khá thoáng. | [Trước](before/nha-tho-lon.jpg) · [Sau](after/nha-tho-lon.jpg) · [ĐT](after/mobile-nha-tho-lon.jpg) |
| Nhà hát Lớn | 5 | 5 | 4 | 5 | 5 | Hàng cột hướng ra quảng trường. Mặt đường ôm khoảng đón có lối đi tiếp ra bảo tàng. | [Trước](before/nha-hat-lon.jpg) · [Sau](after/nha-hat-lon.jpg) · [ĐT](after/mobile-nha-hat-lon.jpg) |
| Phố Hàng Đào | 4 | 4 | 4 | 4 | 4 | Nhìn thấy quầy hàng và mặt phố khi rẽ. Khoảng hở giữa vài nhà vẫn lớn đối với phố buôn. | [Trước](before/hang-dao.jpg) · [Sau](after/hang-dao.jpg) · [ĐT](after/mobile-hang-dao.jpg) |
| Chợ Đồng Xuân | 5 | 5 | 5 | 5 | 5 | Hai dãy sạp tạo lối giữa, ba vòm chợ thành điểm cuối của sân. | [Trước](before/dong-xuan.jpg) · [Sau](after/dong-xuan.jpg) · [ĐT](after/mobile-dong-xuan.jpg) |
| Ô Quan Chưởng | 5 | 4 | 5 | 5 | 5 | Mặt đường đi xuyên qua vòm và nối hai cụm phố. | [Trước](before/o-quan-chuong.jpg) · [Sau](after/o-quan-chuong.jpg) · [ĐT](after/mobile-o-quan-chuong.jpg) |
| Cầu Long Biên | 5 | 4 | 4 | 4 | 5 | Thấy đường lên cầu, giàn thép và hai bờ. Lòng sông khá hẹp ở góc từ trên xuống. | [Trước](before/long-bien.jpg) · [Sau](after/long-bien.jpg) · [ĐT](after/mobile-long-bien.jpg) |
| Đoan Môn | 5 | 5 | 4 | 5 | 5 | Trục vườn nối kỳ đài với cửa thành. Khoảng đón rộng hơn các lối kề bên. | [Trước](before/doan-mon.jpg) · [Sau](after/doan-mon.jpg) · [ĐT](after/mobile-doan-mon.jpg) |
| Văn Miếu – Quốc Tử Giám | 5 | 5 | 4 | 5 | 5 | Tường, sân lùi và cổng xác lập trục vào. Các lớp mái còn cô đọng. | [Trước](before/van-mieu.jpg) · [Sau](after/van-mieu.jpg) · [ĐT](after/mobile-van-mieu.jpg) |
| Chùa Một Cột | 5 | 5 | 4 | 5 | 5 | Bậc thang đi từ lối vườn tới chùa trên hồ riêng. | [Trước](before/chua-mot-cot.jpg) · [Sau](after/chua-mot-cot.jpg) · [ĐT](after/mobile-chua-mot-cot.jpg) |
| Quảng trường Ba Đình | 5 | 5 | 5 | 5 | 5 | Nhìn chính diện Lăng từ trục cờ, thấy ô cỏ và khoảng nghi lễ giữa hai hàng cây. | [Trước](before/ba-dinh.jpg) · [Sau](after/ba-dinh.jpg) · [ĐT](after/mobile-ba-dinh.jpg) |
| Di tích Nhà tù Hỏa Lò | 5 | 4 | 4 | 5 | 5 | Tường hai bên dẫn vào cổng Maison Centrale và cùng lùi sau vỉa hè. | [Trước](before/hoa-lo.jpg) · [Sau](after/hoa-lo.jpg) · [ĐT](after/mobile-hoa-lo.jpg) |
| Chùa Trấn Quốc | 5 | 5 | 5 | 4 | 5 | Sân trước gắn với lối ven hồ. Mặt nước tách tháp khỏi các công trình bên kia. | [Trước](before/tran-quoc.jpg) · [Sau](after/tran-quoc.jpg) · [ĐT](after/mobile-tran-quoc.jpg) |
| Phủ Tây Hồ | 4 | 5 | 4 | 4 | 5 | Mái phủ và sân nổi trên nền nước. Mép bán đảo còn góc cạnh. | [Trước](before/phu-tay-ho.jpg) · [Sau](after/phu-tay-ho.jpg) · [ĐT](after/mobile-phu-tay-ho.jpg) |
| Bảo tàng Mỹ thuật Việt Nam | 5 | 5 | 4 | 5 | 5 | Đường phố mở vào sân của khối nhà dài, hai sườn có mặt tiền làm chuẩn tỷ lệ. | [Trước](before/my-thuat.jpg) · [Sau](after/my-thuat.jpg) · [ĐT](after/mobile-my-thuat.jpg) |
| Bảo tàng Lịch sử Quốc gia | 5 | 5 | 4 | 5 | 5 | Mái bát giác đọc rõ từ vỉa hè. Phần vườn sau vẫn thưa trong góc cao. | [Trước](before/lich-su.jpg) · [Sau](after/lich-su.jpg) · [ĐT](after/mobile-lich-su.jpg) |
| Cột cờ Hà Nội | 5 | 4 | 4 | 5 | 5 | Nhìn được chân kỳ đài và trục đi về cửa thành qua vườn. | [Trước](before/cot-co.jpg) · [Sau](after/cot-co.jpg) · [ĐT](after/mobile-cot-co.jpg) |
| Phố đường tàu | 5 | 5 | 5 | 4 | 4 | Sân quan sát có rào, ray và dãy mặt tiền tạo ba lớp. Chiều dài đường tàu được nén mạnh. | [Trước](before/pho-duong-tau.jpg) · [Sau](after/pho-duong-tau.jpg) · [ĐT](after/mobile-pho-duong-tau.jpg) |

## Chơi thử và hiệu năng

30 kiểm thử đơn vị và 39 kiểm thử trình duyệt đã đạt. Các lượt hộ chiếu dùng thời gian tăng tốc trong bản kiểm thử để ghé đủ 19 địa danh bằng bàn phím và cảm ứng. Lượt riêng từ Hàng Đào đến chợ Đồng Xuân dùng tốc độ đi bộ tự động thông thường. Từ đầu phiên, người thử mở cẩm nang, chọn đi bộ đến Tháp Rùa và chủ động mở thẻ để lấy tem. Bản phát hành tĩnh không chứa giao diện điều khiển kiểm thử.

| Một lượt tải lạnh mỗi cấu hình | Máy tính 1280 × 720 | Cảm ứng giả lập 844 × 390 |
|---|---:|---:|
| Mở cẩm nang lần đầu, bản cũ → mới | 5,254 → 4,144 giây | 4,036 → 2,776 giây |
| Hoàn tất khởi tạo cảnh mới | 2,530 giây | 2,314 giây |
| Lấy tem đầu, bản cũ → mới | 7,390 → 6,564 giây | 5,978 → 4,691 giây |
| FPS trung vị khi đi | 59,9 | 59,9 |
| Thời gian khung hình p95 | 16,8 ms | 17,2 ms |

Phép đo dùng Chrome, Radeon 780M, băng thông 10 Mbps, độ trễ 45 ms và máy chủ tĩnh cục bộ. Lần bấm chuột mở cẩm nang trên máy tính vượt mục tiêu 4 giây khoảng 0,14 giây. GPU của hai lượt giống nhau. Chưa có phép đo trên điện thoại vật lý để xác nhận mục tiêu 30 FPS. [Dữ liệu trước](before/browser-metrics.json) · [Dữ liệu sau](after/browser-metrics.json) · [Vị trí chụp trên máy tính](after/frames.json) · [Vị trí chụp trên điện thoại](after/mobile-frames.json)

## Lối vào đền Ngọc Sơn và sinh hoạt ngoài trời

Từ lối dạo bờ đông, người chơi rẽ vào sân gạch, đi dưới vòm Đài Nghiên rồi mới bước lên cầu Thê Húc. Mặt cầu gỗ kết thúc ở giao điểm với đường bờ hồ. Năm tầng Tháp Bút đứng trên gò đá riêng, bên cạnh trục đi bộ. Mô hình nén khoảng cách giữa các hạng mục. [Hồ sơ của Cục Di sản văn hóa](https://dsvh.gov.vn/di-tich-lich-su-va-danh-lam-thang-canh-ho-hoan-kiem-va-den-ngoc-son-2978) · [Ảnh từ lối dạo](outdoors/ngoc-son.jpg)

Bảo vệ trong game đứng bên cửa Hỏa Lò, Đoan Môn, Bảo tàng Lịch sử Quốc gia và Bảo tàng Mỹ thuật. Sân Nhà hát Lớn và Nhà thờ Lớn có người chụp ảnh cho bạn đồng hành. Tia sáng gắn vào đầu đèn trên máy ảnh trong 0,23 giây và tắt khi người chơi chọn giảm chuyển động. Đây là bố trí nhân vật cho trò chơi. [Các cảnh ở tầm mắt người chơi](outdoors/visitors.jpg)

So với bản `1d952f9`, quy hoạch có 276 cây đường phố thay cho 244 cây, 17 quầy nhỏ thay cho 12 và thêm năm quán có bàn ăn. Bộ sinh bố trí 1.060 cụm cây thấp và hoa trước khi dành chỗ cho 17 cảnh sinh hoạt. Kiểm tra mạng đường xác nhận cả 171 cặp địa danh đi bộ được. Kiểm thử cảm ứng tại Chùa Một Cột đi từ hè vào giữa bụi hoa bằng một lần chạm rồi đi ngược ra bằng cần điều khiển.

## Chạy lại

- `npm run build:map` dựng lại mạng đi bộ từ thiết kế. Quy trình CI đối chiếu từng byte với bản lưu trong kho.
- `npm run check:map -- .cache/level-review` xuất ma trận, số đo hình học và bản đồ nhiệt. `npm run test:e2e` chạy các lượt chơi ở ba phong cách.
- `npm run build:review` rồi `node tools/capture-play-layout.mjs after .cache/review-dist REVISION` chụp đủ 19 điểm và ba góc rộng. Thêm `mobile` sau mã bản dựng để chụp khung cảm ứng.
- `npm run preview:review` rồi `node tools/playtest-map.mjs` ghi thời gian tải, khung hình và tem đầu. Có thể chọn máy chủ bằng biến `ATLAS_URL`. Dùng `node tools/measure-first-input.mjs .cache/first-input.json` với URL bản phát hành để đo ba lượt mở cẩm nang bằng phím B.
