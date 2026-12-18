# Đặc tả Kỹ thuật & Nghiệp vụ (`docs/spec.md`)

## 1. Tổng quan & Nguồn ngày hệ thống (`TODAY`)
- Hệ thống `clinicq-booking` gồm Backend Spring Boot 3 (`http://localhost:8080/api`) và Frontend React Vite (`http://localhost:5173`), dùng MySQL 8 (`clinicq_db`).
- Mọi nghiệp vụ liên quan tới "hôm nay" (`TODAY`) đọc từ cấu hình `clinicq.today` (biến môi trường `CLINICQ_TODAY=2026-12-23` trong `clinicq-booking/.env`). **Tuyệt đối không** dùng `LocalDate.now()`.
- Cơ sở dữ liệu gốc [clinicq-booking/database/init.sql](file:///d:/FORCODE/starter-kit/clinicq-booking/database/init.sql) giữ nguyên không sửa (2 bảng `doctors`, `appointments` với 6 bác sĩ và 22 lịch khám mẫu).
- Các endpoint sẵn có giữ nguyên tương thích:
  - `GET /api/health` -> `200 { "ok": true, "today": "YYYY-MM-DD" }`
  - `GET /api/doctors` -> `200 { "doctors": [...] }`
  - `GET /api/appointments` -> `200 { "appointments": [...] }`
  - `POST /api/appointments` -> `201 { "appointment": ... }`
- Định dạng lỗi thống nhất cho mọi API: HTTP `400` / `404` / `409` kèm body `{ "error": "<thông điệp lỗi rõ ràng bằng tiếng Anh>" }`.

---

## 2. Mục 4.1 — Sửa lỗi tìm tên, lọc chuyên khoa & Check-in

### 2.1. Tìm kiếm & Lọc danh sách lịch khám: `GET /api/appointments`
- Query parameters (tất cả đều tùy chọn): `?status=&specialty=&patient=`
  - `status`: nếu khác `null` và không rỗng, phải khớp một trong `BOOKED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED` (sai -> `400`).
  - `specialty`: nếu khác `null` và không rỗng, phải khớp một trong `GENERAL`, `PEDIATRICS`, `DERMATOLOGY` (sai -> `400`).
  - `patient`: `trim()` hai đầu; nếu `null` hoặc sau khi `trim()` rỗng thì **không lọc**; ngược lại lọc chứa chuỗi con **không phân biệt hoa thường** (`Locale.ROOT`) trên `appointment.getPatientName()`.
- Kết hợp đồng thời cả 3 bộ lọc `status` + `specialty` + `patient`, giữ thứ tự `id` tăng dần.

### 2.2. Check-in bệnh nhân: `POST /api/appointments/{id}/check-in`
- Request body JSON:
  ```json
  { "arrivalTime": "HH:mm" }
  ```
- Kiểm tra & mã lỗi:
  1. `arrivalTime` thiếu, `null`, rỗng hoặc không đúng chuẩn strict `^\d{2}:\d{2}$` / giờ phút không hợp lệ (ví dụ `"8:00"`, `"25:00"`, `"08:60"`) -> `400`.
  2. Không tìm thấy lịch `{id}` -> `404`.
  3. `appointment.status != BOOKED` (ví dụ `CHECKED_IN`, `COMPLETED`, `CANCELLED`) hoặc `!appointment.appointmentDate.equals(TODAY)` -> `409`.
  4. So sánh `arrivalTime` với `appointment.startTime`:
     - Đến sớm (`arrivalTime < startTime`), đúng giờ (`arrivalTime == startTime`), hoặc trễ **tối đa 15 phút** (`arrivalTime <= startTime.plusMinutes(15)`):
       - Chuyển `status = CHECKED_IN`.
       - Lưu `arrivalTime`.
       - Trả `200 OK` với `{ "appointment": ... }`.
     - Đến trễ **quá 15 phút** (`arrivalTime.isAfter(startTime.plusMinutes(15))`): xử lý theo **Quy tắc tự quyết** ở mục 2.3 bên dưới.

### 2.3. Quy tắc tự quyết: Bệnh nhân đến trễ quá 15 phút (`> 15` phút) khi check-in (Phương án A)
- **Có cho check-in không**: **Không** — trả về HTTP `409 Conflict` với `{ "error": "Patient arrived more than 15 minutes late; check-in rejected" }`.
- **Trạng thái lịch**: Giữ nguyên `BOOKED`, không ghi `arrivalTime` (vẫn là `null`).
- **Có tính phí không**: Không tính thêm phí tại bước check-in (nếu bệnh nhân chọn đổi lịch ngay sau đó sẽ áp dụng quy tắc phí đổi lịch ở mục 4.2 — cùng ngày = `30%` phí khám).
- **Lễ tân làm gì tiếp**: Tư vấn bệnh nhân chọn **Đổi lịch** (mục 4.2) sang khung giờ/ngày phù hợp hoặc **Hủy lịch** để nhả khung giờ trống cho người khác.
- **Lý do lựa chọn**: Mỗi khung khám chỉ dài 30 phút nên bệnh nhân đến trễ hơn một nửa khung giờ sẽ làm dồn lịch các ca kế tiếp; giữ nguyên `BOOKED` thay vì tự động hủy giúp tránh mất dữ liệu ngoài ý muốn và cho phép lễ tân thao tác Đổi lịch trực tiếp theo mục 4.2 (vốn chỉ cho phép đổi khi trạng thái là `BOOKED`).
- **Ca kiểm mẫu trên `init.sql`**: Lịch `#12` (`Ly Thanh Tung`, bác sĩ `#1 Nguyen Thi Lan`, ngày `2026-12-23`, giờ `10:30`, `BOOKED`) đến lúc `10:50` (trễ 20 phút > 15 phút) -> `POST /api/appointments/12/check-in` với `{"arrivalTime":"10:50"}` trả `409`, lịch `#12` giữ nguyên `status = BOOKED`, `arrivalTime = null`, `rescheduleFee = 0`.

### 2.4. Giao diện Frontend mục 4.1
- Bộ lọc danh sách: thêm `<select>` lọc **Chuyên khoa** (`Tất cả`, `GENERAL`, `PEDIATRICS`, `DERMATOLOGY`) kết hợp đồng thời với ô **Trạng thái** và ô **Tìm tên bệnh nhân**.
- Bảng danh sách: hiển thị chuyên khoa bác sĩ; với lịch `BOOKED` có `appointmentDate === today`, có nút/nhập giờ `HH:mm` để thực hiện Check-in và hiển thị kết quả/lỗi rõ ràng trên banner.

---

## 3. Mục 4.2 — Đổi lịch có tính phí & lưu lịch sử

### 3.1. Lưu lịch sử đổi lịch qua JPA `@Entity`
- Entity mới: `com.clinicq.model.AppointmentRescheduleHistory`, ánh xạ bảng `appointment_reschedule_history` (tự tạo bởi `spring.jpa.hibernate.ddl-auto=update`):
  - `id`: `BIGINT AUTO_INCREMENT PRIMARY KEY`
  - `appointment_id`: `BIGINT NOT NULL`, `@ManyToOne` FK tới `appointments(id)`
  - `old_date`: `DATE NOT NULL`
  - `old_start_time`: `TIME NOT NULL` (`@JsonFormat(pattern = "HH:mm")`)
  - `new_date`: `DATE NOT NULL`
  - `new_start_time`: `TIME NOT NULL` (`@JsonFormat(pattern = "HH:mm")`)
  - `fee`: `INT NOT NULL`
  - `rescheduled_date`: `DATE NOT NULL`

### 3.2. API Đổi lịch & Xem lịch sử
- `POST /api/appointments/{id}/reschedule`
  - Request: `{ "newDate": "YYYY-MM-DD", "newStartTime": "HH:mm" }`
  - Response `200 OK`:
    ```json
    {
      "appointment": { ... },
      "fee": 35000,
      "history": [ ... ]
    }
    ```
- `GET /api/appointments/{id}/reschedule-history`
  - Kiểm tra `{id}` tồn tại (`404` nếu không tồn tại).
  - Response `200 OK`: `{ "history": [ ... ] }` (sắp theo `id` tăng dần).

### 3.3. Quy tắc & toàn bộ trường hợp biên mục 4.2
1. `{id}` không tồn tại -> `404`.
2. Chỉ đổi lịch có `status == BOOKED` và `oldDate >= TODAY`:
   - `status != BOOKED` (`CHECKED_IN`, `COMPLETED`, `CANCELLED`) -> `409`.
   - `oldDate.isBefore(TODAY)` (ví dụ `#10` ngày `2026-12-20`) -> `409`.
   - `oldDate.equals(TODAY)` (ví dụ `#1`, `#2`, `#20`) vẫn đổi được.
3. Giới hạn số lần đổi: tối đa **2 lần** (`rescheduleCount >= 2` -> `409`, ví dụ `#8`; lịch có `rescheduleCount == 1` như `#21` vẫn đổi được lần 2).
4. Kiểm tra `newDate` và `newStartTime`:
   - `newDate` phải strict `YYYY-MM-DD` và là ngày lịch có thật (ví dụ `2026-02-30` -> `400`).
   - Phải thỏa `TODAY < newDate <= TODAY.plusDays(14)` (`newDate <= TODAY` hoặc `newDate > 2027-01-06` với `TODAY=2026-12-23` -> `400`).
   - `newStartTime` phải là khung giờ hợp lệ 30 phút (`08:00`–`11:30` hoặc `13:30`–`16:30`, phút `00` hoặc `30`; sai -> `400`).
   - Trùng y hệt ngày và giờ hiện tại (`newDate.equals(oldDate) && newStartTime.equals(oldStartTime)`) -> `400`.
5. Kiểm tra trùng lịch bác sĩ:
   - Không được trùng bác sĩ + `newDate` + `newStartTime` với bất kỳ lịch khác đang ở trạng thái giữ chỗ (`BOOKED`, `CHECKED_IN`, `COMPLETED`) — loại trừ chính lịch `{id}` và bỏ qua lịch `CANCELLED` (ví dụ bác sĩ `#5` ngày `2026-12-27 14:00` có `#7` đang `CANCELLED` thì vẫn đặt/đổi vào được) -> trùng thì trả `409`.
6. Tính phí đổi lịch:
   - `daysBefore = ChronoUnit.DAYS.between(TODAY, oldDate)`:
     - `daysBefore >= 3`: `0%`
     - `1 <= daysBefore <= 2`: `15%`
     - `daysBefore == 0` (`oldDate == TODAY`): `30%`
   - Công thức làm tròn nghìn bằng `BigDecimal` + `RoundingMode.HALF_UP`:
     - `rawFee = BigDecimal.valueOf(consultationFee).multiply(rate)`
     - `fee = rawFee.divide(BigDecimal.valueOf(1000), 0, RoundingMode.HALF_UP).intValueExact() * 1000`
     - Ví dụ: `#4` (`230.000 * 15% = 34.500 -> 35.000`); `#2` (`185.000 * 30% = 55.500 -> 56.000`); `#21` (`230.000 * 0% = 0`).
   - Cộng dồn `fee` vào `appointment.rescheduleFee`, tăng `rescheduleCount += 1`, cập nhật `appointmentDate = newDate`, `startTime = newStartTime`.
   - Lưu bản ghi `AppointmentRescheduleHistory` với `rescheduledDate = TODAY`.

### 3.4. Giao diện Frontend mục 4.2
- Với lịch `BOOKED` có `appointmentDate >= today`, có nút **Đổi lịch** để nhập `newDate` và chọn `newStartTime` từ danh sách khung giờ hợp lệ.
- Mỗi lịch đều có nút/vùng xem **Lịch sử đổi** gọi `GET /api/appointments/{id}/reschedule-history` (tải lại trang F5 vẫn hiển thị lại đầy đủ lịch sử từ MySQL).

---

## 4. Mục 4.3 — Hoàn tất khám, mã giảm giá & báo cáo theo bác sĩ

### 4.1. Hoàn tất khám: `POST /api/appointments/{id}/complete`
- Request body JSON:
  ```json
  {
    "serviceFee": 0,
    "discountCode": "HEALTH10"
  }
  ```
- Kiểm tra & trường hợp biên:
  1. `{id}` không tồn tại -> `404`.
  2. `appointment.status != CHECKED_IN` (`BOOKED`, `COMPLETED`, `CANCELLED`) -> `409`.
  3. `serviceFee` (tùy chọn):
     - Bỏ qua hoặc `null` -> `0`.
     - Bắt chặt kiểu JSON: chỉ chấp nhận JSON integer `>= 0`. Số âm (`-1000`), số thập phân (`12.5` hoặc `1000.0`), chuỗi (`"10000"`, `"abc"`), boolean, object/array -> `400`.
  4. `discountCode` (tùy chọn):
     - Bỏ qua, `null` hoặc chuỗi rỗng `""` -> không giảm giá (`discountAmount = 0`, lưu `discountCode = null`).
     - Chỉ chấp nhận đúng chuỗi `"HEALTH10"` (**phân biệt hoa thường, KHÔNG tự trim**). Mọi mã khác (kể cả `"health10"`, `" HEALTH10"`, `"HEALTH10 "`, `" "`, `"SAVE10"`) -> `400`.
  5. Tính tiền (bắt buộc `BigDecimal` + `RoundingMode.HALF_UP`):
     - Nếu có mã `"HEALTH10"`:
       - `base = consultationFee + serviceFee` (**không** gồm `rescheduleFee`).
       - `tenPercent = BigDecimal.valueOf(base).multiply(new BigDecimal("0.10"))`
       - `roundedDiscount = tenPercent.divide(BigDecimal.valueOf(1000), 0, RoundingMode.HALF_UP).intValueExact() * 1000`
       - `discountAmount = Math.min(roundedDiscount, 50000)`
       - Lưu `discountCode = "HEALTH10"`.
     - `totalAmount = consultationFee + rescheduleFee + serviceFee - discountAmount`.
     - Ghi `serviceFee`, `discountCode`, `discountAmount`, `totalAmount`, `completedDate = TODAY`, chuyển `status = COMPLETED`.
  6. Trả `200 OK` với `{ "appointment": ... }`.
  7. Sau khi đã `COMPLETED`, mọi yêu cầu `/check-in` hoặc `/reschedule` lên lịch đó đều trả `409`.

### 4.2. Báo cáo theo bác sĩ: `GET /api/reports/doctors`
- Query parameters bắt buộc: `?from=YYYY-MM-DD&to=YYYY-MM-DD`
  - Thiếu `from` hoặc `to`, sai định dạng `YYYY-MM-DD`, ngày không có thật, hoặc `from > to` -> `400`.
- Quy tắc thống kê:
  - Lọc các lịch khám có **`from <= appointmentDate <= to`** (tính cả 2 đầu, lọc theo `appointment_date`, **không** lọc theo `completed_date`).
  - Trả về **đủ tất cả bác sĩ** trong bảng `doctors`, sắp xếp theo `doctorId` (`id`) tăng dần (không xếp hạng). Bác sĩ không có lịch trong khoảng thời gian có số đếm và doanh thu = `0`.
  - `completedCount`: số lịch `COMPLETED` của bác sĩ trong `[from, to]`.
  - `cancelledCount`: số lịch `CANCELLED` của bác sĩ trong `[from, to]`.
  - `revenue`: tổng `totalAmount` của các lịch `COMPLETED` của bác sĩ trong `[from, to]` (`BOOKED` và `CHECKED_IN` không được cộng vào doanh thu).
- Response `200 OK`:
  ```json
  {
    "from": "2026-12-01",
    "to": "2026-12-31",
    "doctors": [
      {
        "doctorId": 1,
        "doctorName": "Nguyen Thi Lan",
        "specialty": "GENERAL",
        "completedCount": 0,
        "cancelledCount": 1,
        "revenue": 0
      }
    ]
  }
  ```

### 4.3. Giao diện Frontend mục 4.3
- Với lịch `CHECKED_IN`, có nút **Hoàn tất khám** cho nhập `Phí dịch vụ` (tuỳ chọn, số nguyên `>= 0`) và `Mã giảm giá` (tuỳ chọn).
- Hiển thị đầy đủ các khoản phí (`Phí khám`, `Phí đổi`, `Phí DV`, `Giảm giá`, `Tổng tiền`) trên bảng danh sách.
- Thêm khu vực **Báo cáo theo bác sĩ** cho chọn `Từ ngày` (`from`) và `Đến ngày` (`to`), nút xem báo cáo và bảng hiển thị đủ bác sĩ theo `id` tăng dần.

---

## 5. Phạm vi KHÔNG làm (Out of Scope)
- Không xây dựng đăng nhập, phân quyền tài khoản, thanh toán trực tuyến, gửi email/SMS.
- Không thêm CRUD bác sĩ hoặc tự động hủy lịch quá hạn bằng cron job.
- Không sửa `clinicq-booking/database/init.sql` và `sample-agent.diff`.
- Không cài thêm thư viện UI nặng bên ngoài (giữ React + Vite + CSS thuần).
