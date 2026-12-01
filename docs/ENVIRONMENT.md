# Môi trường

Windows, PowerShell, Node.js 24, Python 3.12, npm, Git và FFmpeg. Phiên bản JavaScript đã khóa trong package-lock.json. Đầu vào papercraft ở commit 30e9aaff8aa244e2237f3ea8921952dcd2e8cda8. Chỉ mã dùng cho runtime được sao chép vào thư mục vendor. Phần tài liệu tham khảo, gallery và công cụ đo có thể lấy từ commit này.

Trình duyệt kiểm thử dùng Chrome cài trên máy qua Playwright. Dùng media query pointer:coarse cho cần điều khiển. Kết quả chạy Chromium trên Windows và profile mô phỏng điện thoại được ghi tách biệt với nghiệm thu bằng phần cứng thật. FFmpeg viết MP4 H.264 có AAC từ hình và Web Audio của phiên chạy.

Cập nhật bản đồ bằng quy trình trong docs/WORLD.md. Kiểm thử offline dùng dữ liệu cache, kiểm nguồn trực tiếp cần mạng. Tệp evidence/performance.json ghi cấu hình đo cụ thể và số liệu thô mỗi lượt.
