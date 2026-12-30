# Đặc tả hành vi độc lập

Đầu vào là một âm tiết tối đa 64 phím ASCII hoặc chữ Việt Unicode dựng sẵn. Lõi thuần nhận chuỗi, độ dài, chỉ số kiểu gõ và vùng đệm UTF-16. Trả độ dài hoặc -1 nếu sai tham số. Không lưu trạng thái giữa các lần gọi. Tính lại từ đầu khi xóa phím.

| Kiểu | sắc huyền hỏi ngã nặng | â ê ô ă ơ ư đ |
|---|---|---|
| Telex | s f r x j | aa ee oo aw ow uw dd |
| VNI | 1 2 3 4 5 | a6 e6 o6 a8 o7 u7 d9 |
| VIQR | ' ` ? ~ . | a^ e^ o^ a( o+ u+ dd |

Ví dụ kiểm nhận theo hướng dẫn người dùng HANOKEY 0.18 trong HANOKEY.zip, mục Bắt đầu và Kiểu gõ. leex và le64 → lễ → 禮. nguoi72 → người. Ctrl+Space đổi giữa Hán Nôm và Quốc ngữ. Space chốt gợi ý đang chọn, Enter giữ âm Việt, Esc bỏ âm. Dùng mũi tên hoặc chuột để chọn, dành số cho VNI. Chế độ trực tiếp cho phép nhập dấu câu đặc biệt. Gõ trong cửa sổ riêng, chỉ sao chép khi người dùng yêu cầu.

Nguồn đối chiếu là văn bản hướng dẫn và điều khoản, tên tệp trong ZIP. Không đọc mã triển khai, không chạy tệp bên ngoài. Không phân phối kèm chương trình, phông, mô hình, từ điển, hay bộ chuyển CVNSS4.0. Chưa có đặc tả kiểm thử độc lập cho CVNSS4.0.

SHA-256 của hai đầu vào tham chiếu
99611fe8e8911fc9125bc7b286ce29fea889dfd994807d8a5225cd46a25ec5a0  HANOKEY.zip
8137cdf0949444f5e7cec215befc9391d768701c9dafc5f93adcf3d0e58ba708  cvnss4_0_converter.pro.v5_0.audit_safe(1).js

## Bản 0.2

Chỉ số 0, 1, 2 giữ cách đặt dấu hòa, thủy. Chỉ số 3, 4, 5 dùng cùng phím với cách viết hoà, thuỷ. Một âm tối đa 64 đơn vị UTF-16. Dấu hai chấm đứng giữa nguyên âm và phím thanh chỉ định vị trí nhận dấu. Telex ooo cho oo. Cả hai giao diện gộp gợi ý của hai cách đặt dấu khi gõ bằng phím.

Chuyển đoạn xử lý theo từng từ trong vùng chọn hoặc toàn bộ ô văn bản. Đầu vào Unicode được chuẩn hóa NFC, tách theo ký tự trắng rồi xử lý phần phím ASCII. Cố gắng giữ nguyên liên kết, email, chuỗi bắt đầu bằng số và các từ dài quá giới hạn. Không tự chọn chữ Hán cho cả đoạn vì có thể có nhiều đồng âm. VIQR dùng dấu câu làm phím nên cần kiểm tra kết quả.

Dữ liệu âm đọc được bổ sung từ Unihan 17.0.0 sau bản đầu. Dữ liệu Unicode có giấy phép riêng trong UNICODE-LICENSE.txt. Quy tắc xử lý vẫn do Nomkey triển khai độc lập.

## Bộ mã 0.5

codes.tsv có hai cột. Khóa gồm tiền tố c, w hoặc s và mã thường, giá trị là chuỗi chữ theo thứ tự gợi ý. Mỗi ứng viên là một điểm mã Unicode. Web và Windows dùng chung bảng, tách theo ký tự Unicode, không cắt đôi cặp surrogate. Tra chính xác mỗi mã, không tự chèn khi không khớp. Chỉ nhập từng chữ trong ba chế độ này. Mã không truyền vào hàm chuyển thanh tiếng Việt.
