# Nomkey 0.5.0 cho Windows · Long Ngo · MIT

## Bản dựng

Khi main thay đổi, tác vụ Windows biên dịch và thử lõi C++ cùng WinForms. release/Build.ps1 còn tạo hai EXE độc lập x86 và x64 từ Engine.cs sinh bằng TypeScript từ core.cpp. Mỗi tệp nhúng words.tsv, MIT và giấy phép Unicode. Cần .NET Framework 4.8. Đây là trình soạn thảo trong cửa sổ riêng. Bản web 0.5 tiếp tục có chức năng cụm từ và sổ tay riêng.

Gói CI có chữ UNSIGNED trong tên, dùng cho kiểm thử nội bộ. Tệp EXE được phát hành phải qua các bước dưới đây. Số phiên bản được đặt trong Nomkey.cs, windows.yml và Qualify.ps1. Tăng cả ba trước khi phát hành phiên bản tiếp theo. Không thay thế tài sản của bản đã phát hành.

## Thiết lập ký số

1. Trong Microsoft Artifact Signing, hoàn tất xác minh danh tính và tạo hồ sơ **Public Trust**. Tên chủ thể chứng thư theo hồ sơ được duyệt. Tên tác giả Long Ngo trong phần mềm không thay thế tên pháp lý này.
2. Cấu hình liên kết danh tính OIDC cho môi trường GitHub nomkey-signing. Subject là `repo:cryptofundsasia-code/Nomkey:environment:nomkey-signing`. Giới hạn triển khai ở main, bảo vệ thay đổi workflow. Cấp quyền đọc hồ sơ và vai trò Artifact Signing Certificate Profile Signer ở phạm vi hồ sơ.
3. Trong môi trường trên, cấu hình secrets AZURE_CLIENT_ID, AZURE_TENANT_ID và AZURE_SUBSCRIPTION_ID. Dùng variables SIGNING_RESOURCE_GROUP, SIGNING_ACCOUNT, SIGNING_PROFILE, SIGNING_ENDPOINT và SIGNING_SUBJECT. Trường cuối phải trùng toàn bộ Subject của chứng thư, gồm thứ tự và dấu cách. Không đưa khóa riêng, token hay mật khẩu vào Git.
4. Chạy Nomkey Windows từ Actions trên main. Có thể đặt biến cấp kho NOMKEY_AUTO_DRAFT=true để tạo nháp khi đẩy lên main. Chỉ bật khi chuẩn bị phiên bản mới vì mỗi phiên bản có một nháp. Nếu thiếu hồ sơ, sai chủ thể hoặc chữ ký không hợp lệ, quá trình dừng trước bước tạo nháp.

Mỗi lần đóng gói, bộ kiểm tra tính SHA-256 cho từng tệp rồi đọc lại danh sách. Danh sách CI chỉ áp dụng cho tệp chưa ký. Danh sách nháp được tính lại sau khi ký và đóng dấu thời gian RFC 3161. Đối chiếu thêm chữ ký Authenticode, tên chủ thể và dấu thời gian. Không lấy tên nhà phát hành kỳ vọng từ một EXE chưa tin cậy.

## Kiểm nghiệm bản nháp

Dùng tài khoản Windows x64 thử nghiệm riêng, có kết nối mạng, PowerShell 7 chạy STA, GitHub CLI đã đăng nhập và quyền quản lý bản nháp. Máy cần Defender đang hoạt động và cập nhật, Word, Excel và PowerPoint bản desktop đã kích hoạt, Chrome có Safe Browsing. Đóng các ứng dụng Office. Nếu Defender yêu cầu quyền cao hơn, dùng máy kiểm thử được quản trị đúng quyền. Không tắt bảo vệ và không bỏ chặn tệp.

1. Từ trang GitHub Releases của kho, mở bản nháp bằng Chrome. Tải bảy tệp vào một thư mục NTFS mới, giữ nguyên tên, kể cả LICENSE. Nếu Chrome chặn hoặc cảnh báo, dừng kiểm nghiệm. Không chọn giữ tệp bất chấp cảnh báo.
2. Ghi nhận kết quả trong trang Tệp đã tải xuống của Chrome. Script kiểm tra tiến trình Chrome có chữ ký, dấu vùng Internet và máy chủ GitHub. Các dấu này riêng lẻ không chứng minh Safe Browsing đã kết luận an toàn. Cần người kiểm thử xác nhận quan sát thực tế. Tải bản nháp và tải bản công khai có thể có kết quả khác nhau.
3. Dùng bản mã đúng commit của lần chạy được tin cậy, đối chiếu mã commit với GitHub Actions. Đặt các biến bên dưới theo hồ sơ Azure và lần chạy đó.

```powershell
pwsh -STA -File ./release/Qualify.ps1 -Folder C:\QA\Nomkey -Commit $commit -Publisher $subject
```

Script đối chiếu digest của bảy tài sản với GitHub, xác minh hai chữ ký, quét Defender từng EXE và chạy kiểm thử Office qua COM. Mỗi EXE tạo chuỗi kiểm tra bằng lõi Telex và thao tác chọn chữ. Word, Excel và PowerPoint lần lượt lưu, đóng, mở lại DOCX, XLSX và PPTX rồi so khớp Unicode. Đây là phép thử bảo toàn văn bản, chưa đo khả năng hiển thị phông chữ, gõ trực tiếp trong Office hay chạy trên hệ điều hành 32 bit thật.

4. Đọc Nomkey-QA.json trong thư mục tải. Để kiểm nghiệm lại và công khai khi đạt, thêm `-Publish` vào lệnh trên. Lệnh sẽ tải báo cáo PASS lên nháp, xác minh lại tám tài sản và đổi nháp thành bản chính thức. Nếu báo cáo bị chặn, sửa nguyên nhân và thử lại. Không công bố thủ công khi thiếu kết quả. Nếu lần tải báo cáo trước đã thành công nhưng công bố bị gián đoạn, kiểm tra tài sản của nháp trước khi thử lại.

## Kiểm tra sau khi tải về

Tải hai EXE, LICENSE, UNICODE-LICENSE.txt, WUBI-LICENSE.txt và SHA256SUMS.txt từ cùng bản phát hành. Chạy từ bản mã tin cậy.

```powershell
./release/Verify.ps1 -Folder C:\QA\Nomkey -Publisher $subject
Get-FileHash C:\QA\Nomkey\Nomkey-x64.exe -Algorithm SHA256
Get-AuthenticodeSignature C:\QA\Nomkey\Nomkey-x64.exe
```

Nguồn tham khảo gồm [Microsoft Artifact Signing](https://learn.microsoft.com/azure/artifact-signing/quickstart), [tác vụ ký](https://github.com/Azure/artifact-signing-action), [Defender](https://learn.microsoft.com/defender-endpoint/command-line-arguments-microsoft-defender-antivirus) và [Chrome Safe Browsing](https://support.google.com/chrome/answer/6261569).
