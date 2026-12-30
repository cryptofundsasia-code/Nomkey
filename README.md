# Nomkey · Bộ gõ và tra cứu Hán Nôm

Long Ngo phát triển • MIT • WinForms tiếng Việt • Xử lý tại máy

## Ba cách nhập bổ sung trong Nomkey 0.5

Chọn kiểu gõ trong **Soạn thảo**. Ba cách dưới đây nhận một mã cho mỗi chữ. Nhập chữ Latin thường hoặc hoa, chọn bằng ↑ ↓ rồi chạm chữ hoặc nhấn Enter hay Space. Shift + Enter giữ nguyên mã. Dùng Telex, VNI, VIQR hoặc Trực tiếp khi muốn nhập cụm từ theo âm Việt.

| Kiểu | Mặt chữ 明 | Mặt chữ 中 | Mặt chữ 漢 | Số mã | Chữ riêng biệt |
|---|---|---|---|---:|---:|
| Cangjie (Thương Hiệt) | AB | L | ETLO | 27.046 | 29.189 |
| Wubi 86 (Ngũ Bút) | JE hoặc JEG | KHK | IAKW | 21.746 | 20.902 |
| Song phím (gần Xiaohe) | MK | VS | HJ | 414 | 44.342 |

* Cangjie dùng mã kCangjie của Unihan, ví dụ A tương ứng 日, B tương ứng 月. Gõ AB để chọn 明.
* Wubi 86 giữ các mã đơn tự và mã rút gọn có trong bảng Jidian. Mã ngắn có thể trả về nhiều chữ.
* Song phím dựa trên âm Quan thoại kMandarin, bỏ thanh. Ví dụ míng → m + ing → MK, zhōng → zh + ong → VS. Dùng v cho ü sau n/l. Âm mở đầu a, o, e lặp nguyên âm nếu đứng một mình, giữ hai chữ nếu dài hai ký tự, hoặc ghép chữ đầu với phím vần. Đây là biến thể hai phím lấy cảm hứng từ Xiaohe, không hỗ trợ dự đoán cả câu hay toàn bộ âm đa âm.
* Trên web, mở **Bàn phím mã và gợi nhớ phím** hoặc chạm một ví dụ. Với nhiều kết quả, dùng Page Up và Page Down. Trong **Tra cứu**, nhập mặt chữ để xem các mã đã biết. Sổ tay lưu theo âm Việt khi có dữ liệu. Bản WinForms dùng danh sách chọn, hỗ trợ cùng bảng mã.
* Các cột đếm riêng từng bảng và có chồng lặp. Trong 8.313 chữ gốc của Nomkey, số chữ có mã lần lượt là 4.172, 3.943 và 4.367. Không suy ra âm Việt từ âm Quan thoại.

### Tái tạo bảng mã

Dữ liệu [Unihan 17.0](https://github.com/unicode-org/unicodetools/tree/main/unicodetools/data/ucd/17.0.0/Unihan) dùng theo [Unicode-3.0](UNICODE-LICENSE.txt). Dữ liệu Wubi được lọc từ [Kyle Bing, rime-wubi86-jidian](https://github.com/KyleBing/rime-wubi86-jidian), giữ [giấy phép MIT của Kyle Bing](WUBI-LICENSE.txt). Chỉ nhập các hàng dữ liệu đơn tự. Không thực thi YAML. Mã băm Git của ba tệp nguồn được ghi trong import-codes.py.

```sh
python3 import-codes.py kCangjie.txt kMandarin.txt wubi86_jidian.dict.yaml
node tools.ts
node tools.ts --check
node test-offline.mjs
```

Dùng Python 3.10+ và Node 24. Giữ codes.tsv và WUBI-LICENSE.txt bên cạnh mã nguồn khi biên dịch. Cả hai được nhúng vào EXE. Nếu đã dùng bản cũ, biên dịch lại để nhận bảng mới.

## Windows 0.5.0 đang kiểm nghiệm

[Quy trình phát hành và xác minh SHA-256](RELEASE.md) · [GitHub Actions](https://github.com/cryptofundsasia-code/Nomkey/actions) · [GitHub Releases](https://github.com/cryptofundsasia-code/Nomkey/releases)

Bản đóng gói độc lập x86 và x64 dùng lõi sinh từ C++ và nhúng dữ liệu vào EXE. Chỉ dùng EXE công khai khi chữ ký, SHA-256 và báo cáo kiểm nghiệm cùng phiên bản đều hợp lệ. Các lệnh biên dịch tại máy bên dưới tạo bản phát triển chưa ký.

## [Mở Nomkey trên trình duyệt](https://cryptofundsasia-code.github.io/Nomkey/)

* **Soạn thảo**. Nhập `vieejt nam` bằng Telex, `vie65t nam` bằng VNI hoặc `vie^.t nam` bằng VIQR. Dấu cách phân tách các âm. Enter chọn 越南. Shift + Enter giữ âm Việt. Có thể mở TXT UTF-8, viết dọc, in và tải văn bản. Lưu tệp trước khi đóng trang.
* **Tra cứu**. Nhập âm có dấu hoặc không dấu, chữ hay mã Unicode. Tra bản thảo xét tối đa 128 ký tự đầu vùng chọn. Kết quả liệt kê âm có thể có của cả cụm khớp nguyên văn và từng chữ khác nhau. Không tự dịch câu.
* **Đối chiếu**. Đặt hai văn bản cạnh nhau, kiểm tra từng dòng và xuất TSV. Xem trước tối đa 500 dòng. Phần được tô gồm mọi ký tự nằm giữa đầu và cuối giống nhau.
* **Sổ tay**. Lưu tối đa 2.000 mục cục bộ, nhập và xuất TSV, ôn chữ bằng thẻ. Chỉ lưu mục người dùng chọn. Khi chạy từ tệp hoặc trong chế độ riêng tư, việc lưu có thể bị hạn chế.

Chạy ngoại tuyến bằng Nomkey.html. Google Fonts chỉ tải khi có mạng, có phông hệ thống dự phòng. Phông Nom Na Tong giúp hiển thị chữ hiếm. Giao diện web này tách biệt với ứng dụng WinForms.

## Khởi động Windows

Mở Nomkey.html bằng Edge hoặc Chrome để thử ngoại tuyến ngay. Không cần cài đặt. Bản HTML chứa bản sao bảng chữ khi tạo gói.


Giải nén toàn bộ vào thư mục có quyền ghi. Dùng Windows 10 x86/x64 hoặc Windows 11 x64 với .NET Framework 4.8 và csc.exe. Chọn một cách sau.

* Mở **Start.cmd** để biên dịch bản AnyCPU, kiểm tra nhanh rồi mở ứng dụng. Từ lần sau mở Nomkey.exe trong cùng thư mục.
* Mở **Install.cmd** để cài riêng cho tài khoản hiện tại trong %LOCALAPPDATA%\Nomkey và thêm lối tắt vào Start. Để gỡ, đóng ứng dụng, sao lưu words.tsv nếu đã sửa, xóa thư mục đó và lối tắt Nomkey trong shell:Programs.
* Nếu có gói Windows do CI tạo, giải nén, chọn thư mục x86 hoặc x64 và mở Nomkey.exe cùng NomCore.dll và words.tsv tương ứng.

Không cần quyền quản trị. Không tắt bảo vệ Windows nếu máy chặn tệp. Bản thử nghiệm chưa ký số.

## Gõ thử trong WinForms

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

Cụm từ trên web được lọc từ [nomnaviet/rime-nom-viet](https://github.com/nomnaviet/rime-nom-viet), © 2025 Nôm Na Việt, [MIT](RIME-LICENSE.txt). Tệp gốc nom_viet.dict.yaml có Git blob f2261937843be0ca85195282c7d1c3c48f2ec96e. Giữ cụm 2 đến 6 chữ có các âm Telex khớp từng chữ với words.tsv. Loại cặp trùng, ưu tiên trọng số cao. Còn 26.747 cụm âm và 27.331 cặp âm với cách viết. Đây là phép đối chiếu tự động, chưa thẩm định theo văn cảnh.

Chạy `node import-rime.mjs /path/to/nom_viet.dict.yaml` rồi `node tools.ts` để tạo lại hai bản HTML từ mã nguồn đã kiểm tra. Tệp web.js, web.css và offline.template.html dùng chung cho index.html và Nomkey.html. Khi đổi dữ liệu hoặc lõi, hãy kiểm tra lại các cặp trong phrases.tsv.


Mã do Long Ngo phát triển theo MIT. Tệp words.tsv kết hợp priority.tsv với [Unihan kVietnamese 17.0.0](https://github.com/unicode-org/unicodetools/blob/main/unicodetools/data/ucd/17.0.0/Unihan/kVietnamese.txt). Giữ kèm [giấy phép Unicode-3.0](UNICODE-LICENSE.txt). Chạy node import-unihan.ts đường-dẫn-tới-kVietnamese.txt rồi node tools.ts để tái tạo. Sao lưu tùy chỉnh trước khi tạo lại. Xem [kết quả kiểm thử](TESTS.md) trong kho mã.

## Giới hạn

Chỉ gõ trong cửa sổ riêng. Bảng tra có 4.664 âm đọc, 8.313 chữ riêng biệt và 8.667 cặp âm với chữ. Cần đối chiếu văn cảnh khi chọn chữ. VNI là kiểu nhập số, đầu ra Unicode, chưa có bảng mã VNI-Windows cũ. Quy tắc dấu theo âm tiết có thể sai với từ ngoại ngữ, văn bản nhiều từ dán vào ô gõ, hoặc tổ hợp phím đặc biệt. Chọn Trực tiếp để giữ nguyên. Chưa có nhận giọng nói, tạo chữ, CVNSS4.0 hoặc bộ gõ toàn hệ thống. Xem SPEC.md trong kho mã để biết phạm vi đối chiếu.

## Phát triển và kiểm thử

* Node 24 chạy node tools.ts để sinh Engine.cs từ tập con C++ và xác minh từ điển. Chạy node tools.ts --check để phát hiện tệp sinh bị lệch.
* Trên Windows cài Visual Studio 2022 Build Tools có Desktop development with C++, chạy build.cmd. Script kiểm tra phiên bản AnyCPU, biên dịch C++17 và C# WinForms riêng từng kiến trúc, chạy tests.cpp và Nomkey.exe --test. Kết quả ở dist. Khi chạy thủ công hãy dùng thư mục build sạch.
* Linux chạy g++ -std=c++17 -Wall -Wextra -Werror -fsanitize=address,undefined -no-pie tests.cpp -o test rồi ./test. Nếu môi trường ptrace chặn LeakSanitizer, đặt ASAN_OPTIONS=detect_leaks=0 và ghi rõ giới hạn.
* Trước phát hành cần thử cài/gỡ trên Windows sạch, xác minh phông chữ, DPI, lưu/mở UTF-8, clipboard, bộ gõ ngoài, quét bảo mật và ký số. CI chỉ kiểm tra biên dịch và hành vi cơ bản.
