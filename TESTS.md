# Kiểm thử Nomkey 0.2

## Dữ liệu và phép đo

Kết hợp 6.653 dạng khác nhau của [danh sách âm tiết đối chiếu](https://github.com/vietnameselanguage/syllable/blob/master/vietnamesesyllable.txt) gồm 6.674 dòng với 4.664 khóa tra trong words.tsv. Hợp của hai tập có 6.906 dạng. Chỉ dùng danh sách ngoài khi kiểm thử cục bộ, không đóng gói lại. Git blob danh sách deefdab741384af3b074ad1e2f878cbc93179381. Git blob kVietnamese 0e11b371d2e46db356be91d5e151afd0304282c9.

Bộ sinh độc lập phân rã Unicode NFD thành phím chữ, phím biến đổi và phím thanh. Mỗi dạng thử Telex, VNI, VIQR với chữ thường, viết hoa chữ đầu và viết hoa toàn bộ. Một số âm ngắn có ca trùng. Năm dạng dùng tùy chọn đặt dấu truyền thống. Ba dạng gịa, duì, iả sử dụng dấu hai chấm để chỉ định vị trí. Các ca kiểm tra thao tác nhập xác định trước, chưa bao phủ mọi thứ tự gõ, lỗi đánh máy hoặc cách viết địa phương.

| Phép thử cục bộ | Kết quả |
|---|---|
| C++ qua thư viện dùng chung trên Linux | 62.154 / 62.154 |
| JavaScript sinh từ lõi, nhập đơn qua Node 24 | 62.154 / 62.154 |
| Cùng tập ca qua hàm chuyển đoạn JavaScript | 62.154 / 62.154 |
| Chuỗi nhiều từ, Unicode tổ hợp, email, URL, xuống dòng, 10.000 lần lặp | Đạt trên Node |
| C++ với AddressSanitizer và UndefinedBehaviorSanitizer | Đạt 458 ca, 4 kiểm tra tham số, 50.000 chuỗi UTF-16 ngẫu nhiên |
| Windows x86, x64 và giao diện trình duyệt thực | Chưa xác minh |

Không bật kiểm tra rò bộ nhớ trong lần chạy cục bộ do ptrace. Kiểm tra ngẫu nhiên đo giới hạn ghi và độ dài kết quả. Kiểm thử này không chứng nhận an toàn tuyệt đối hoặc xác nhận nghĩa của từng chữ Hán Nôm.

## Chạy lại trên Linux

Dùng Node 24, Python 3 và g++ với C++17. Để chạy tập đầy đủ, truyền đường dẫn tệp âm tiết tải riêng làm đối số cho test-corpus.py. Nếu bỏ qua đối số, chỉ kiểm tra các âm đọc của từ điển đi kèm, giống tác vụ corpus trên GitHub.

```sh
node tools.ts --check
g++ -O2 -std=c++17 -fPIC -shared core.cpp -o core-test.so
python3 test-corpus.py /path/to/vietnamesesyllable.txt
node test-offline.mjs vectors.tmp
g++ -O1 -Wall -Wextra -Werror -std=c++17 -fsanitize=address,undefined -no-pie tests.cpp -o /tmp/nomkey-test
/tmp/nomkey-test
```

## Web 0.3

Chạy node tools.ts --check rồi node test-offline.mjs. Kiểm tra mọi cặp trong phrases.tsv theo từng chữ, tra ngược, nhập bốn chế độ, nhập TSV lỗi, chọn gợi ý, đối chiếu và lưu chữ bằng DOM mô phỏng. Tác vụ layout chạy test-layout.mjs với Chromium tại chiều rộng 320, 390, 768, 1024 và 1440 px. Tác vụ này ngắt tải phông bên ngoài để thử phông dự phòng.

## Bộ mã 0.5

Kiểm tra cấu trúc 49.206 mã trong codes.tsv, khớp danh sách ứng viên cả chữ hoa và tra ngược từng ký tự. Thử các phím chọn, phân trang, mã không hợp lệ và chèn 明 bằng ba chế độ. Đây là kiểm tra tính nhất quán theo bảng dữ liệu, chưa xác nhận độc lập từng âm hoặc thứ tự thông dụng. Kiểm thử EXE --test bổ sung AB, JEG, MK. Kiểm tra giao diện Chromium được khai báo trong test-layout.mjs.
