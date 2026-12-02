# La bàn và đường đi trong Nếp Giấy

Bản chơi mở ở bờ tây Hồ Gươm. Bảy khu nối nhau bằng phố buôn, lối dạo, cầu và sân công cộng. Người chơi đi theo đường hiển thị trên cả hai bản đồ. X tăng về đông, Z tăng về nam. HUD quy đổi mỗi đơn vị sa bàn thành hai mét trong game. Tọa độ trên thẻ địa danh là kinh vĩ độ ngoài đời và có nguồn riêng.

## Dựng lại sa bàn

1. Sửa các nút rẽ, tuyến có tên, mép nước và sân trong **data/play-layout.json**. Mỗi tuyến dùng một mặt cắt gồm loại đường, nửa bề rộng và chiều rộng vỉa hè. Mỗi địa danh khai báo một nút nhận dấu, hướng mặt tiền, chiều rộng, chiều sâu, sân và tỷ lệ.
2. Chạy `npm run build:map`. Tệp **data/play-world.json** là đầu vào đã biên dịch cho cả game, bản đồ, lối đi NPC và bộ kiểm thử. Các cạnh có chung nút mới tạo thành giao lộ. Đổi seed, dãy mặt tiền, nhịp lô, hàng cây và cụm quầy ở **data/district-grammar.json**.
3. Chạy `npm run check:map` để xuất ma trận 19 × 19, bản đồ nhiệt và kiểm tra hình học. Chạy `npm run build:review` rồi `node tools/capture-play-layout.mjs` để chụp ảnh từ điểm nhận dấu.

[Xem đồ án bảy khu](map-design.md) · [Kiểm toán bản trước](audit.md) · [Kiểm tra bản dựng](map-review/results.md)

## Nguồn tham chiếu vị trí

Kho lưu khảo sát gồm **data/raw/osm.geojson**, **data/raw/song-hong.json** và **data/world.json**. Bản trích do Geofabrik phát hành, dữ liệu của cộng đồng OpenStreetMap theo ODbL 1.0. Chạy `node tools/build_world.mjs` để tạo lại đồ thị khảo sát từ đầu vào đã lưu. Lệnh `node tools/osm_fetch.mjs --refresh` trích lại từ PBF, cần Python cùng osmium và shapely. Bản ghi công và bản khảo sát có trong gói tĩnh. [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Geofabrik Việt Nam](https://download.geofabrik.de/asia/vietnam.html)

Tháp Rùa nhận dấu từ bờ hồ. Điểm Ngọc Sơn nằm trong sân sau cầu Thê Húc. Điểm Long Biên ở trên nhịp cầu. Phố đường tàu dùng sân quan sát riêng trong trò chơi. [Vị trí địa danh và tài liệu đối chiếu](../data/facts)

