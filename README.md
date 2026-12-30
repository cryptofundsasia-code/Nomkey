# Nomkey 0.2 · Bản thử nghiệm cho Windows

Long Ngo phát triển • MIT • WinForms tiếng Việt • Xử lý tại máy

## Khởi động

Mở Nomkey.html bằng Edge hoặc Chrome để thử ngoại tuyến ngay. Không cần cài đặt. Bản HTML chứa bản sao bảng chữ khi tạo gói.


Giải nén toàn bộ vào thư mục có quyền ghi. Dùng Windows 10 x86/x64 hoặc Windows 11 x64 với .NET Framework 4.8 và csc.exe. Chọn một cách sau.

* Mở **Start.cmd** để biên dịch bản AnyCPU, kiểm tra nhanh rồi mở ứng dụng. Từ lần sau mở Nomkey.exe trong cùng thư mục.
* Mở **Install.cmd** để cài riêng cho tài khoản hiện tại trong %LOCALAPPDATA%\Nomkey và thêm lối tắt vào Start. Để gỡ, đóng ứng dụng, sao lưu words.tsv nếu đã sửa, xóa thư mục đó và lối tắt Nomkey trong shell:Programs.
* Nếu có gói Windows do CI tạo, giải nén, chọn thư mục x86 hoặc x64 và mở Nomkey.exe cùng NomCore.dll và words.tsv tương ứng.

Không cần quyền quản trị. Không tắt bảo vệ Windows nếu máy chặn tệp. Bản thử nghiệm chưa ký số.

## Gõ thử

Chọn Telex, VNI hoặc VIQR. Đặt con trỏ vào ô trên và gõ leex, le64 hoặc le^~ để thấy “lễ”. Bật Hán Nôm và nhấn Space để chèn 禮. Thử gõ nam rồi dùng ↑ ↓ để chọn 南 hoặc 男. Enter chèn nguyên âm tiết tiếng Việt. Khi tắt Hán Nôm, Space chèn từ kèm khoảng trắng. Esc bỏ phần gõ dở. Ctrl+Space chuyển chế độ. Ô lớn cho phép sửa văn bản trực tiếp. Chốt âm trước khi lưu hoặc sao chép.

Đặt bộ gõ ngoài ở chế độ tiếng Anh để tránh xử lý hai lần. Thêm âm ở words.tsv theo mẫu một âm viết thường, một Tab, các chữ cách nhau một dấu cách. Lưu UTF-8 và mở lại. Chữ hiếm cần phông hỗ trợ ký tự đó.

## Chuyển chuỗi nhiều từ

Dán chuỗi phím vào vùng văn bản phía dưới. Bôi đen phần muốn chuyển, hoặc bỏ chọn để xử lý cả văn bản. Chọn kiểu gõ rồi bấm **Chuyển đoạn**. Trong trình duyệt dùng **Hoàn tác** ngay sau khi chuyển. Trong WinForms dùng Ctrl+Z.

| Kiểu | Chuỗi thử | Kết quả |
|---|---|---|
| Telex | Tooi yeeu tieengs Vieetj! | Tôi yêu tiếng Việt! |
| VNI | To6i ye6u tie61ng Vie65t! | Tôi yêu tiếng Việt! |
| VIQR | To^i ye^u tie^'ng Vie^.t! | Tôi yêu tiếng Việt! |

* Bật **Dấu kiểu hoà** để gõ hoà, thuỷ. Tắt để gõ hòa, thủy.
* Gõ boong để được bông, booong để được boong. Gõ huow để được huơ.
* Nếu hai cách viết trùng phím, thêm dấu hai chấm ngay trước phím thanh tại nguyên âm cần đánh dấu. Telex giaj → giạ, gi:ja → gịa (chữ ị nhận dấu nặng). VNI dui:2 → duì. VIQR ia:? → iả.
* Chỉ chuyển đoạn chứa chuỗi phím. Tiếng Anh, mã định danh và dấu câu VIQR có thể bị đổi ngoài ý muốn. Đầu ra đoạn là chữ Quốc ngữ. Chọn chữ Hán Nôm từng âm trong ô trên.

## Nguồn dữ liệu

Mã do Long Ngo phát triển theo MIT. Tệp words.tsv kết hợp priority.tsv với [Unihan kVietnamese 17.0.0](https://github.com/unicode-org/unicodetools/blob/main/unicodetools/data/ucd/17.0.0/Unihan/kVietnamese.txt). Giữ kèm [giấy phép Unicode-3.0](UNICODE-LICENSE.txt). Chạy node import-unihan.ts đường-dẫn-tới-kVietnamese.txt rồi node tools.ts để tái tạo. Sao lưu tùy chỉnh trước khi tạo lại. Xem [kết quả kiểm thử](TESTS.md) trong kho mã.

## Giới hạn

Chỉ gõ trong cửa sổ riêng. Bảng tra có 4.664 âm đọc, 8.313 chữ riêng biệt và 8.667 cặp âm với chữ. Cần đối chiếu văn cảnh khi chọn chữ. VNI là kiểu nhập số, đầu ra Unicode, chưa có bảng mã VNI-Windows cũ. Quy tắc dấu theo âm tiết có thể sai với từ ngoại ngữ, văn bản nhiều từ dán vào ô gõ, hoặc tổ hợp phím đặc biệt. Chọn Trực tiếp để giữ nguyên. Chưa có nhận giọng nói, tạo chữ, CVNSS4.0 hoặc bộ gõ toàn hệ thống. Xem SPEC.md trong kho mã để biết phạm vi đối chiếu.

## Phát triển và kiểm thử

* Node 24 chạy node tools.ts để sinh Engine.cs từ tập con C++ và xác minh từ điển. Chạy node tools.ts --check để phát hiện tệp sinh bị lệch.
* Trên Windows cài Visual Studio 2022 Build Tools có Desktop development with C++, chạy build.cmd. Script kiểm tra phiên bản AnyCPU, biên dịch C++17 và C# WinForms riêng từng kiến trúc, chạy tests.cpp và Nomkey.exe --test. Kết quả ở dist. Khi chạy thủ công hãy dùng thư mục build sạch.
* Linux chạy g++ -std=c++17 -Wall -Wextra -Werror -fsanitize=address,undefined -no-pie tests.cpp -o test rồi ./test. Nếu môi trường ptrace chặn LeakSanitizer, đặt ASAN_OPTIONS=detect_leaks=0 và ghi rõ giới hạn.
* Trước phát hành cần thử cài/gỡ trên Windows sạch, xác minh phông chữ, DPI, lưu/mở UTF-8, clipboard, bộ gõ ngoài, quét bảo mật và ký số. CI chỉ kiểm tra biên dịch và hành vi cơ bản.
