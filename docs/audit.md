# Kiểm toán sa bàn trước khi dựng lại

Mốc e1f1351. [19 khung hình đến nơi](map-review/before/contact.jpg) · [Ba góc rộng và toàn đồ](map-review/before/overview.jpg) · [Vị trí, hướng, kích thước ảnh và giờ](map-review/before/frames.json)

## Hành trình

319 nút và 337 cạnh khảo sát, qua hàm nắn phố thành 326 nút và 344 cạnh trong game. Tim đường trải 407,143 × 275,690 đơn vị. Tất cả 19 điểm đến được và 344 tim đường qua kiểm tra bước chân. Với tốc độ thường 3,35 đơn vị/giây, 128/171 cặp dài hơn 40 giây, trung vị 66,458 giây, cực đại 187,007 giây từ Bảo tàng Lịch sử Quốc gia đến Phủ Tây Hồ. Đây là thời gian tính trên tuyến chỉ dẫn, chưa cộng thời gian chọn hướng. Chạy nhanh đạt 5,4 đơn vị/giây, đi theo chỉ dẫn 4,5. Góc chơi phố có FOV 27°, góc cúi 34°. Khung chụp dùng 1200 × 740, camera phố, ánh sáng chiều. [Ma trận thời gian](map-review/before/route-seconds.csv) · [Số đo, tọa độ và hình học từng điểm](map-review/before/measurements.json)

## Nguyên nhân và bằng chứng

- Bộ dựng lấy các đường nối điểm nhận dấu từ OpenStreetMap, nới từng cụm theo tọa độ, rồi uốn những cạnh đâm vào lô di tích. Bản đồ lớn hiển thị khảo sát trong khi bản đồ nhỏ hiển thị phố sau biến đổi. Xe, người đi bộ và hướng dẫn có thể đọc cùng một chỗ rẽ theo các dấu hiệu khác nhau.
- Có 4.494 vị trí sinh cảnh, gồm 929 nhà và 92 ngõ. Một số mặt tiền bám đường và có seed cố định. Các lớp nhà, ngõ, vườn, quầy, dây và khách được chạy riêng, có lớp dùng chỉ số vòng lặp toàn thành phố hoặc tọa độ thế giới cố định. Thay một đoạn đường có thể đổi mẫu ở đoạn khác.
- Cột Cờ có nhà ống đỏ che chân kỳ đài từ góc đến nơi. Hai đầu tường Hỏa Lò lộ trên cỏ và hướng ra nhánh nhựa bo tròn. Sau sân nhà thờ có lối lát kết thúc trên cỏ. Hai làn bên chợ Đồng Xuân kết thúc sát mặt sau nhà chợ. [Cột Cờ](map-review/before/cot-co.jpg) · [Hỏa Lò](map-review/before/hoa-lo.jpg) · [Nhà thờ](map-review/before/nha-tho-lon.jpg) · [Chợ](map-review/before/dong-xuan.jpg)
- Hai nhà phố ép sát bờ hẹp ở Trấn Quốc. Góc đến cầu Long Biên thiếu sinh hoạt bãi sông để báo trước chuyến vượt cầu. Các đoạn lát cắt bãi cỏ ở Ba Đình thiếu chỗ đến rõ rệt. Ở phố đường tàu, sân xem có rào là một chi tiết nên giữ. [Trấn Quốc](map-review/before/tran-quoc.jpg) · [Long Biên](map-review/before/long-bien.jpg) · [Ba Đình](map-review/before/wide-ba-dinh.jpg) · [Phố đường tàu](map-review/before/pho-duong-tau.jpg)
- Trong 753 ô 8 × 8 gần đường, có 26 ô thiếu mục đích hoặc cảnh vật; 14/49 ngã có ít nhất ba đường cách mô hình địa danh gần nhất trên 20 đơn vị. Bốn cặp biên mái giao nhau trong phép chiếu bằng. Cần xác nhận độ cao ở lần soi hình học; ảnh tĩnh cũng không đủ để kết luận vật thể chặn người đi bộ. [Bản đồ nhiệt](map-review/before/empty-cells.svg) · [Phép đo và tọa độ cảnh báo](map-review/before/measurements.json)
