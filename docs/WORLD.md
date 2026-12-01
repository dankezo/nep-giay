# Mạng đường Hà Nội

Dữ liệu lấy từ bản OpenStreetMap ngày 29 tháng 11 năm 2026 do Geofabrik phát hành. Trò chơi mang theo đường và mặt nước trong bản tĩnh. Người chơi có thể khám phá cả 19 địa danh khi các máy chủ bản đồ bên ngoài gián đoạn. Dữ liệu bản đồ phái sinh phát hành theo ODbL 1.0. [Ghi công OpenStreetMap](https://www.openstreetmap.org/copyright) · [Bản trích Việt Nam](https://download.geofabrik.de/asia/vietnam.html)

## Tạo lại dữ liệu

Từ thư mục dự án, chạy `node tools/osm_fetch.mjs` rồi `node tools/build_world.mjs`. Hai đầu vào đã lưu là `data/raw/osm.geojson` và `data/raw/song-hong.json`. Để so sánh mà vẫn giữ bản đang chơi, truyền đường dẫn đầu ra vào lệnh thứ hai.

Để trích lại cả hai đầu vào, dùng Python 3.10 trở lên, cài `python -m pip install osmium==4.3.2 shapely` và chạy `node tools/osm_fetch.mjs --refresh`. Công cụ kiểm MD5 của [bản PBF theo ngày](https://download.geofabrik.de/asia/vietnam/vietnam-261129.osm.pbf) trước khi trích. Khi dùng bản đã lưu, chạy `node tools/osm_fetch.mjs --refresh --pbf <tệp>`. Biến môi trường `PYTHON` chọn trình thông dịch. [MD5 công bố](https://download.geofabrik.de/asia/vietnam/vietnam-261129.osm.pbf.md5)

## Từ phố thật đến sa bàn

- Gốc chiếu ở 21,0279° Bắc, 105,8523° Đông. X tăng về đông, Z tăng về nam. Trên dữ liệu chiếu ban đầu, một đơn vị tương ứng 20 m gần tâm. Trên sa bàn, bề rộng đường, khoảng lùi, sân và chiều dài thị giác của một số đoạn được điều chỉnh để vừa công trình và người đi bộ.
- Bản GeoJSON giữ mã way, dãy node, tên, lớp đường và tọa độ WGS84. Chỉ nối các đoạn cùng mã node. Các lối cấm hoặc riêng tư có gắn thẻ đã được lọc. Phần bờ sông giữ cả vòng trong của bãi giữa. [Hồ Hoàn Kiếm](https://www.openstreetmap.org/relation/198437) · [Hồ Tây](https://www.openstreetmap.org/way/9635863) · [Hồ Trúc Bạch](https://www.openstreetmap.org/relation/9735266) · [Sông Hồng](https://www.openstreetmap.org/relation/6907107) · [Nhánh sông](https://www.openstreetmap.org/way/1162959477)
- `data/world.overrides.json` ghi tọa độ lối đến của từng điểm. Thuật toán nối các lối đến qua thành phần liên thông của mạng OSM, giữ giao lộ và giản lược đoạn cong với sai số tối đa 5 m. Bản khảo sát trong `data/world.json` có 276 nút, 285 cạnh và năm đa giác mặt nước.
- `render/site-layout.ts` dành chỗ cho thân công trình, xoay mặt tiền, nới ô phố Hàng Đào và dẫn đường quanh các khuôn viên. Khi chia một cạnh để đi vòng, các cạnh con chia nhau đúng số mét của cạnh gốc. Bản chơi có 293 nút, 302 cạnh và 25 ngõ phụ đi vào được. Cả hai phong cách và bản đồ trong cẩm nang dùng cùng một mặt bằng.
- Điểm ghi trên thẻ là vị trí địa danh. Tháp Rùa nhận dấu ở bờ hồ, Ngọc Sơn nhận trong sân sau cổng đảo, cầu Long Biên nhận trên nhịp vượt sông. Đường trong trò chơi từ vị trí mở màn đến điểm ngắm Tháp Rùa dài 77 m và đến Phủ Tây Hồ dài 6.900 m. Điều kiện tham quan ngoài đời phụ thuộc địa điểm và thời điểm.

## Kiểm tra

Chạy `npm test` để kiểm mọi cạnh, mặt đường, mét khảo sát, tuyến qua cầu và ngõ. Chạy `node tools/audit-districts.mjs` để xuất số đo mô hình, vị trí và lối nhận dấu của cả 19 địa danh. [Số đo và nguồn cho từng điểm](../evidence/khu-pho/mat-bang.json) · [Ảnh từ bản chơi](media)
