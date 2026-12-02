# Kiến trúc

Vite đóng gói trang tĩnh. src/main.ts giữ một trạng thái trò chơi gồm vị trí trên mạng đường, điểm đang xem, đích, ngôn ngữ, trạng thái hộp thoại và tập các dấu duy nhất. Một hành trình thủ công và một hành trình tự đi đều cập nhật cùng Walker trong core/navigation.ts. A* dùng khoảng cách hình học nhân với tỷ lệ mét/đơn vị nhỏ nhất toàn mạng làm hàm ước lượng. Khi đang ở giữa cạnh, xét đủ cả hai đầu. Mỗi bước sử dụng phần quãng đường còn lại khi qua giao lộ.

Thao tác bàn phím và cần điều khiển được chiếu lên hệ trục màn hình của gói đang mở. Mỗi hộp thoại dùng dialog.showModal() để giới hạn tiêu điểm và tạm dừng di chuyển. Dấu lưu theo mã địa danh qua bộ đọc/ghi chịu lỗi của localStorage. Tài nguyên WebGL, sự kiện và vòng vẽ thuộc từng instance. Khi đổi gói, tải gói mới và chuyển giao vị trí, trạng thái cùng đích hiện tại. Lỗi khởi tạo WebGL chuyển về bản hai chiều.

Bản đồ nhỏ và danh sách sử dụng cùng data/play-world.json, facts và tập dấu. Bản vẽ lam áp dụng hình học 2D và ký hiệu bản đồ lên dữ liệu đó. Gói mặc định dùng Three.js, hình học dựng bằng mã, tấm họa tiết, ánh sáng và các bộ phận dựng riêng cho từng địa danh.
