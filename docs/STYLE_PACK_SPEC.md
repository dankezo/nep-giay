# Hợp đồng đồ họa phiên bản 1

Thêm một thư mục vào styles có style.json và index.ts. Manifest cần name trùng tên thư mục, version, adapterVersion 1, implemented và degraded. Mọi từ khóa trong core/catalog.ts xuất hiện đúng một lần trong hai danh sách. Có thể diễn đạt một đối tượng bằng ký hiệu ở gói giản lược.

Hàm mount nhận container, World và các tùy chọn. surface cung cấp đường có bán kính, sân đi bộ, vật cản cố định và phép kiểm tra điểm. onGroundPick(point) trả về true khi lõi nhận đích đi bộ mới. onPick, reducedMotion và tùy chọn âm gấp được dùng cho địa danh, trợ năng và âm thanh. Gói 3D chiếu con trỏ xuống nền với Raycaster, gói 2D đổi điểm ảnh sang tọa độ thế giới. setFootTarget vẽ vị trí đích và projectGround hỗ trợ kiểm thử từ thao tác con trỏ thực. onPick trả id công trình, kể cả khi người chơi chọn dấu trên cảnh. Cài đặt toàn bộ StyleInstance từ render/contract.ts. Trục x hướng đông và z hướng nam. Góc heading tính bằng atan2(dx,dz). screenUp() trả vectơ đi tới phía trên màn hình. Giá trị zoom 1 là tỷ lệ mở màn. Mảng đường dẫn chứa các điểm trong tọa độ cảnh.

Khi bỏ một gói, giải phóng GPU, ảnh, vòng hoạt họa và sự kiện. Sau khi thêm gói, tải ?style=tên-gói, chụp sáu góc trong tests/golden_cameras.json, kiểm lại cả thao tác chạm và bàn phím. Xem styles/swap-test và styles/_placeholder cho một bản vẽ phẳng.

`World.sites` cung cấp tâm mô hình, góc mặt tiền, tỷ lệ, khoảng lùi và loại khuôn viên đã khớp với đường. Mỗi khuôn viên giữ chung mã với địa danh và mã nút nhận dấu. Cầu có trường `crossing` trên đoạn đường. Mặt nước có thể có vòng trong để giữ phần bãi khô. Gói có máy quay xoay có thể cung cấp `bearing()` và `restoreBearing(radians)` để giữ hướng nhìn khi đổi phong cách. Dùng cùng mặt bằng cho hình vẽ, phép chiếu con trỏ và điểm đánh dấu.
