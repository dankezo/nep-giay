# Quyết định triển khai

- Chốt 18 địa danh, gồm hai bảo tàng và Cột cờ. Tuyến mùa thu dùng bờ Hồ Gươm và Trấn Quốc, hai nơi có nhận định về mùa thu kèm nguồn.
- Tháp Rùa là công trình trên đảo, điểm nhận dấu là nút trên bờ. Khoảng cách hiện qua mạng đường gốc. Mạng và hồ dùng dữ liệu từ bản trích OSM của Geofabrik, lưu sẵn để trò chơi không phụ thuộc việc gọi dịch vụ bản đồ.
- Một người chơi có thể tự đi bằng bàn phím, cần cảm ứng, hoặc theo tuyến đã chọn. Theo tuyến vẫn phải đi tới điểm và mở thẻ để nhận dấu. Bộ nhớ cục bộ hỏng thì lưu trong phiên.
- Bản mặc định là 3D Three.js. Tạo hình giấy hoàn toàn bằng mã. Gói thử nghiệm là bản vẽ lam 2D. Khi WebGL khởi tạo thất bại trang dùng gói khối đơn giản.
- Ngôn ngữ ưu tiên truy vấn, lựa chọn đã lưu, quốc gia máy chủ, Country.is tối đa 1,5 giây, rồi ngôn ngữ trình duyệt. [Country.is](https://country.is/) công bố cho phép dùng miễn phí, không yêu cầu khóa và không ghi nhật ký yêu cầu.
- Dấu đầu có thể nhận tại điểm ngắm, người chơi tự quyết khi nào đọc. Thẻ đã đóng dấu mở lại từ danh sách và hộ chiếu. Mở lại giữ nguyên bộ đếm.
