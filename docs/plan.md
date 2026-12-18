# Kế hoạch Thực hiện (`docs/plan.md`)

Mỗi giai đoạn thực hiện tuần tự, kiểm tra biên dịch/build trước khi đưa lệnh kiểm thử thật cho người dùng xác nhận, rồi mới chốt commit tương ứng.

---

## Giai đoạn 1 — Bước 2: Mục 4.1 (Tìm tên, lọc chuyên khoa & Check-in) → Commit #3
- **Tệp dự kiến tác động**:
  - Backend:
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/CheckInRequest.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/service/AppointmentService.java`
    - `clinicq-booking/backend/src/main/java/com/clinicq/controller/AppointmentController.java`
  - Frontend:
    - `clinicq-booking/frontend/src/api/appointmentsApi.js`
    - `clinicq-booking/frontend/src/App.jsx`
    - `clinicq-booking/frontend/src/styles.css`
- **Kiểm tra build**: `.\gradlew.bat compileJava` và `npm run build`.
- **Kiểm thử thật (curl.exe + UI)**:
  - `GET /api/appointments?patient=%20%20nguyen%20%20` (trim & không phân biệt hoa thường), `patient=%20%20%20` (trả đủ), `specialty=DERMATOLOGY` kết hợp `status=BOOKED` và `patient`, `specialty=INVALID` -> `400`.
  - `POST /api/appointments/1/check-in` với `arrivalTime: "08:15"` (trễ đúng 15 phút -> `200`, `CHECKED_IN`), `POST /api/appointments/12/check-in` với `arrivalTime: "10:50"` (trễ 20 phút -> `409`, giữ `BOOKED`), sai giờ `"8:00"` -> `400`, lịch ngày khác (`#4`) -> `409`, lịch không tồn tại (`999`) -> `404`.
  - UI: lọc chuyên khoa kết hợp trạng thái/tìm tên, thao tác check-in hiển thị đúng trên bảng và còn sau F5.

---

## Giai đoạn 2 — Bước 3: Mục 4.2 (Đổi lịch có tính phí & lưu lịch sử) → Commit #4
- **Tệp dự kiến tác động**:
  - Backend:
    - `clinicq-booking/backend/src/main/java/com/clinicq/model/AppointmentRescheduleHistory.java` (mới — `@Entity`)
    - `clinicq-booking/backend/src/main/java/com/clinicq/repository/AppointmentRescheduleHistoryRepository.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/repository/AppointmentRepository.java` (kiểm tra trùng lịch loại trừ `id`)
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/RescheduleRequest.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/RescheduleResponse.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/service/AppointmentService.java`
    - `clinicq-booking/backend/src/main/java/com/clinicq/controller/AppointmentController.java`
  - Frontend:
    - `clinicq-booking/frontend/src/api/appointmentsApi.js`
    - `clinicq-booking/frontend/src/App.jsx`
    - `clinicq-booking/frontend/src/styles.css`
- **Kiểm tra build**: `.\gradlew.bat compileJava` và `npm run build`.
- **Kiểm thử thật (curl.exe + UI)**:
  - Phí `15%` làm tròn HALF_UP (`#4` `230.000 -> 35.000`), phí `30%` (`#2` `185.000 -> 56.000`), phí `0%` lần 2 (`#21` `rescheduleCount: 1 -> 2`), lần 3 bị chặn (`#8` -> `409`), lịch quá khứ (`#10` -> `409`).
  - `newDate <= TODAY` hoặc `> TODAY + 14` -> `400`; khung giờ sai (`12:00`, `09:15`) -> `400`; trùng ngày giờ cũ -> `400`; trùng khung giờ lịch giữ chỗ -> `409`; đặt/đổi vào khung giờ lịch `CANCELLED` (`#7`) -> thành công.
  - `GET /api/appointments/{id}/reschedule-history` và F5 trên UI vẫn còn lịch sử.

---

## Giai đoạn 3 — Bước 4: Mục 4.3 (Hoàn tất khám, mã giảm giá & báo cáo bác sĩ) → Commit #5
- **Tệp dự kiến tác động**:
  - Backend:
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/CompleteAppointmentRequest.java` (mới — bắt chặt JSON `serviceFee` số nguyên)
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/DoctorReportItem.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/dto/DoctorReportResponse.java` (mới)
    - `clinicq-booking/backend/src/main/java/com/clinicq/service/AppointmentService.java`
    - `clinicq-booking/backend/src/main/java/com/clinicq/controller/AppointmentController.java`
    - `clinicq-booking/backend/src/main/java/com/clinicq/controller/ReportController.java` (mới)
  - Frontend:
    - `clinicq-booking/frontend/src/api/appointmentsApi.js`
    - `clinicq-booking/frontend/src/App.jsx`
    - `clinicq-booking/frontend/src/styles.css`
- **Kiểm tra build**: `.\gradlew.bat compileJava` và `npm run build`.
- **Kiểm thử thật (curl.exe + UI)**:
  - `serviceFee` hợp lệ, `null`, âm/thập phân/chuỗi -> `400`; `discountCode`: `"HEALTH10"` (làm tròn HALF_UP, trần `50.000`, không giảm `rescheduleFee`), `""`/`null`, `"health10"`/`" HEALTH10"`/`" "` -> `400`.
  - Hoàn tất lịch không phải `CHECKED_IN` -> `409`; sau `COMPLETED` gọi check-in/đổi lịch -> `409`.
  - `GET /api/reports/doctors?from=2026-12-01&to=2026-12-31`: đủ 6 bác sĩ theo `id` tăng dần, lọc theo `appointment_date`, kiểm `from > to` / thiếu tham số -> `400`.

---

## Giai đoạn 4 — Bước 5: Mục 4.4 (Phản biện `sample-agent.diff`)
- Review Agent chỉ đọc `sample-agent.diff` và `database/init.sql`, chỉ ra đúng 3 lỗi nghiệp vụ, lập bảng 4 cột (`STT | Đoạn mã lỗi | Hậu quả khi chạy thật + ví dụ dữ liệu mẫu | Cách sửa đúng`) để người dùng duyệt.

---

## Giai đoạn 5 — Bước 6: Kiểm thử tích hợp trên `init.sql` gốc & Thu thập bằng chứng
- Dừng BE -> nạp lại `clinicq-booking/database/init.sql` gốc -> bật lại BE -> kiểm tra `/api/health`.
- Chạy chuỗi lệnh `curl.exe` tuần tự không xung đột để lấy output thật cho Mục 2, 3, 4; kiểm tra UI (F5 & F12 Console sạch) và thu thập `npm run build`, `git log --oneline`, `git diff --stat`, `git status`.

---

## Giai đoạn 6 — Bước 7: Hoàn thiện `submission.md` & Rà soát Git → Commit #6
- Điền `submission.md` hoàn toàn từ output chạy thật do người dùng xác nhận, trình bản nháp để duyệt trước khi ghi.
- Kiểm tra an toàn Git (`git status`, `git ls-files`, `git diff` xác nhận không sửa `sample-agent.diff` và `init.sql`) trước khi thực hiện Commit #6 và `git push`.
