# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 07
- **Họ và tên:** Mai Duy Anh
- **Lớp:** CNTT1
- **Link repository GitHub:** https://github.com/RGTPES/MaiDuyAnh_AIDRIVEN_HACKATHON_07
- **Hệ điều hành:** Windows
- **Phiên bản Java, Node.js:** Java 23.0.2 (Java(TM) SE Runtime Environment, build 23.0.2+7-58), Node.js v22.17.1

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

```text
- Quy ước dự án: AGENTS.md
- Đặc tả kỹ thuật & nghiệp vụ: docs/spec.md
- Kế hoạch triển khai: docs/plan.md
- Quyết định quy tắc tự quyết "bệnh nhân đến trễ quá 15 phút":
  * Tệp: docs/spec.md
  * Mục: 2.3. Quy tắc tự quyết: Bệnh nhân đến trễ quá 15 phút (> 15 phút) khi check-in (Phương án A)
  * Tóm tắt quyết định (Phương án A): Không cho check-in (trả HTTP 409 Conflict với { "error": "..." }), giữ nguyên trạng thái BOOKED và arrivalTime = null, không tính thêm phí tại bước check-in; lễ tân tư vấn bệnh nhân Đổi lịch (mục 4.2, áp dụng phí đổi lịch cùng ngày 30%) hoặc Hủy lịch để nhả khung giờ. Ca kiểm mẫu: #12 (Ly Thanh Tung, 2026-12-23 10:30) đến 10:50 -> 409, giữ nguyên BOOKED.
```

---
## 2. Bằng chứng chạy thật – mục 4.1 (Tìm tên, lọc chuyên khoa, check-in)

### Health check
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/health"
```
```text
{"today":"2026-12-23","ok":true}
HTTP 200
```

### Tìm patient 'nguyen'
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?patient=nguyen"
```
```text
{"appointments":[{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":8,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Nguyen Thu Ha","appointmentDate":"2026-12-28","startTime":"15:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":48000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":19,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Nguyen Duc Long","appointmentDate":"2026-12-22","startTime":"09:30","consultationFee":200000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:20","serviceFee":50000,"discountCode":null,"discountAmount":0,"totalAmount":250000,"completedDate":"2026-12-22"}]}
HTTP 200
```

### Tìm patient có dấu cách '  Nguyen  '
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?patient=%20%20Nguyen%20%20"
```
```text
{"appointments":[{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":8,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Nguyen Thu Ha","appointmentDate":"2026-12-28","startTime":"15:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":48000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":19,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Nguyen Duc Long","appointmentDate":"2026-12-22","startTime":"09:30","consultationFee":200000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:20","serviceFee":50000,"discountCode":null,"discountAmount":0,"totalAmount":250000,"completedDate":"2026-12-22"}]}
HTTP 200
```

### Tìm patient chỉ khoảng trắng
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?patient=%20%20%20"
```
```text
{"appointments":[{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":2,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Tran Thi Bich","appointmentDate":"2026-12-23","startTime":"09:00","consultationFee":185000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":3,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Le Hoang Nam","appointmentDate":"2026-12-23","startTime":"08:30","consultationFee":200000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"08:20","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":4,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Pham Minh Chau","appointmentDate":"2026-12-24","startTime":"09:00","consultationFee":230000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":5,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Do Thanh Tam","appointmentDate":"2026-12-26","startTime":"10:00","consultationFee":230000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":6,"doctor":{"id":5,"name":"Hoang Duc Minh","specialty":"DERMATOLOGY","consultationFee":250000},"patientName":"Vu Ngoc Mai","appointmentDate":"2026-12-25","startTime":"14:00","consultationFee":250000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":7,"doctor":{"id":5,"name":"Hoang Duc Minh","specialty":"DERMATOLOGY","consultationFee":250000},"patientName":"Bui Quang Huy","appointmentDate":"2026-12-27","startTime":"14:00","consultationFee":250000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":8,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Nguyen Thu Ha","appointmentDate":"2026-12-28","startTime":"15:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":48000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":9,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Hoang Gia Bao","appointmentDate":"2026-12-23","startTime":"13:30","consultationFee":185000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"13:25","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":10,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Dang Thu Thao","appointmentDate":"2026-12-20","startTime":"09:00","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":11,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Ngo Minh Khoa","appointmentDate":"2026-12-29","startTime":"08:00","consultationFee":200000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":12,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Ly Thanh Tung","appointmentDate":"2026-12-23","startTime":"10:30","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":13,"doctor":{"id":5,"name":"Hoang Duc Minh","specialty":"DERMATOLOGY","consultationFee":250000},"patientName":"Phan Thi Hoa","appointmentDate":"2026-12-10","startTime":"09:00","consultationFee":250000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"08:50","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":250000,"completedDate":"2026-12-10"},{"id":14,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Trinh Van Duc","appointmentDate":"2026-12-12","startTime":"10:00","consultationFee":185000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:55","serviceFee":120000,"discountCode":"HEALTH10","discountAmount":31000,"totalAmount":274000,"completedDate":"2026-12-12"},{"id":15,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Mai Anh Thu","appointmentDate":"2026-12-15","startTime":"08:30","consultationFee":200000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":16,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Cao Bao Ngoc","appointmentDate":"2026-12-16","startTime":"14:30","consultationFee":230000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"14:30","serviceFee":400000,"discountCode":"HEALTH10","discountAmount":50000,"totalAmount":580000,"completedDate":"2026-12-16"},{"id":17,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Kieu Minh Duc","appointmentDate":"2026-12-18","startTime":"15:30","consultationFee":320000,"status":"COMPLETED","rescheduleCount":1,"rescheduleFee":48000,"arrivalTime":"15:20","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":368000,"completedDate":"2026-12-18"},{"id":18,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Ta Thi Nhung","appointmentDate":"2026-12-19","startTime":"08:00","consultationFee":150000,"status":"CANCELLED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":19,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Nguyen Duc Long","appointmentDate":"2026-12-22","startTime":"09:30","consultationFee":200000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:20","serviceFee":50000,"discountCode":null,"discountAmount":0,"totalAmount":250000,"completedDate":"2026-12-22"},{"id":20,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Lam Gia Han","appointmentDate":"2026-12-23","startTime":"16:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":21,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Tran Quoc Viet","appointmentDate":"2026-12-30","startTime":"13:30","consultationFee":230000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":35000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":22,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Duong My Linh","appointmentDate":"2026-12-05","startTime":"11:00","consultationFee":185000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"10:50","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":185000,"completedDate":"2026-12-05"}]}
HTTP 200
```

### Lọc specialty=DERMATOLOGY & status=BOOKED
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?specialty=DERMATOLOGY&status=BOOKED"
```
```text
{"appointments":[{"id":6,"doctor":{"id":5,"name":"Hoang Duc Minh","specialty":"DERMATOLOGY","consultationFee":250000},"patientName":"Vu Ngoc Mai","appointmentDate":"2026-12-25","startTime":"14:00","consultationFee":250000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":8,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Nguyen Thu Ha","appointmentDate":"2026-12-28","startTime":"15:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":48000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},{"id":20,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Lam Gia Han","appointmentDate":"2026-12-23","startTime":"16:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}]}
HTTP 200
```

### Lọc specialty sai (INVALID -> 400)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?specialty=INVALID"
```
```text
{"error":"Invalid specialty filter"}
HTTP 400
```

### Check-in #1 đến sớm 07:55 (200)
```powershell
'{"arrivalTime":"07:55"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/1/check-in"
```
```text
{"appointment":{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"07:55","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}}
HTTP 200
```

### Check-in #2 trễ đúng 15p 09:15 (200)
```powershell
'{"arrivalTime":"09:15"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/check-in"
```
```text
{"appointment":{"id":2,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Tran Thi Bich","appointmentDate":"2026-12-23","startTime":"09:00","consultationFee":185000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:15","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}}
HTTP 200
```

### Check-in #12 trễ > 15p lúc 10:50 theo Phương án A (409)
```powershell
'{"arrivalTime":"10:50"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/12/check-in"
```
```text
{"error":"Patient arrived more than 15 minutes late; check-in rejected"}
HTTP 409
```

### Xác nhận #12 vẫn BOOKED, arrivalTime=null
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?patient=Ly%20Thanh%20Tung"
```
```text
{"appointments":[{"id":12,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Ly Thanh Tung","appointmentDate":"2026-12-23","startTime":"10:30","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}]}
HTTP 200
```

### Check-in #4 khác ngày hẹn (409)
```powershell
'{"arrivalTime":"09:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/4/check-in"
```
```text
{"error":"Appointment can only be checked in on its scheduled date"}
HTTP 409
```

### Check-in #3 đã CHECKED_IN (409)
```powershell
'{"arrivalTime":"08:30"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/3/check-in"
```
```text
{"error":"Only BOOKED appointments can be checked in"}
HTTP 409
```

### Check-in #20 giờ đến sai '8:00' (400)
```powershell
'{"arrivalTime":"8:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/20/check-in"
```
```text
{"error":"arrivalTime must be a valid HH:mm time"}
HTTP 400
```

### Check-in #999 không tồn tại (404)
```powershell
'{"arrivalTime":"09:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/999/check-in"
```
```text
{"error":"Appointment not found"}
HTTP 404
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Đổi lịch và lịch sử)

### Đổi lịch báo trước >= 3 ngày (#5 -> 2026-12-28 10:00, phí 0)
```powershell
'{"newDate":"2026-12-28","newStartTime":"10:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/5/reschedule"
```
```text
{"appointment":{"id":5,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Do Thanh Tam","appointmentDate":"2026-12-28","startTime":"10:00","consultationFee":230000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},"fee":0,"history":[{"id":1,"appointmentId":5,"oldDate":"2026-12-26","oldStartTime":"10:00","newDate":"2026-12-28","newStartTime":"10:00","fee":0,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

### Trùng khung giờ bác sĩ (#4 chọn 2026-12-28 10:00 vừa lấy -> 409)
```powershell
'{"newDate":"2026-12-28","newStartTime":"10:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/4/reschedule"
```
```text
{"error":"Doctor already has an appointment in this slot"}
HTTP 409
```

### Đổi lịch báo trước 1 ngày có làm tròn HALF_UP (#4 -> 35000)
```powershell
'{"newDate":"2026-12-28","newStartTime":"11:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/4/reschedule"
```
```text
{"appointment":{"id":4,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Pham Minh Chau","appointmentDate":"2026-12-28","startTime":"11:00","consultationFee":230000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":35000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},"fee":35000,"history":[{"id":2,"appointmentId":4,"oldDate":"2026-12-24","oldStartTime":"09:00","newDate":"2026-12-28","newStartTime":"11:00","fee":35000,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

### Đổi đúng ngày hẹn (#20 ngày 2026-12-23 -> phí 96000)
```powershell
'{"newDate":"2026-12-26","newStartTime":"16:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/20/reschedule"
```
```text
{"appointment":{"id":20,"doctor":{"id":6,"name":"Vo Ngoc Anh","specialty":"DERMATOLOGY","consultationFee":320000},"patientName":"Lam Gia Han","appointmentDate":"2026-12-26","startTime":"16:00","consultationFee":320000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":96000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},"fee":96000,"history":[{"id":3,"appointmentId":20,"oldDate":"2026-12-23","oldStartTime":"16:00","newDate":"2026-12-26","newStartTime":"16:00","fee":96000,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

### Đổi vào khung giờ lịch đã huỷ (#6 sang slot #7 CANCELLED -> 200, phí 38000)
```powershell
'{"newDate":"2026-12-27","newStartTime":"14:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/6/reschedule"
```
```text
{"appointment":{"id":6,"doctor":{"id":5,"name":"Hoang Duc Minh","specialty":"DERMATOLOGY","consultationFee":250000},"patientName":"Vu Ngoc Mai","appointmentDate":"2026-12-27","startTime":"14:00","consultationFee":250000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":38000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},"fee":38000,"history":[{"id":4,"appointmentId":6,"oldDate":"2026-12-25","oldStartTime":"14:00","newDate":"2026-12-27","newStartTime":"14:00","fee":38000,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

### Đổi lần 2 (#21 -> 2027-01-06 13:30, count=2, cộng dồn phí)
```powershell
'{"newDate":"2027-01-06","newStartTime":"13:30"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/21/reschedule"
```
```text
{"appointment":{"id":21,"doctor":{"id":4,"name":"Pham Thu Trang","specialty":"PEDIATRICS","consultationFee":230000},"patientName":"Tran Quoc Viet","appointmentDate":"2027-01-06","startTime":"13:30","consultationFee":230000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":35000,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null},"fee":0,"history":[{"id":5,"appointmentId":21,"oldDate":"2026-12-30","oldStartTime":"13:30","newDate":"2027-01-06","newStartTime":"13:30","fee":0,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

### Đổi lần 3 bị chặn (#8 -> 409)
```powershell
'{"newDate":"2026-12-30","newStartTime":"15:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/8/reschedule"
```
```text
{"error":"Appointment has reached the maximum of 2 reschedules"}
HTTP 409
```

### Ngày mới vượt quá TODAY+14 (#11 -> 2027-01-07 -> 400)
```powershell
'{"newDate":"2027-01-07","newStartTime":"08:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/11/reschedule"
```
```text
{"error":"newDate must be after today and within 14 days from today"}
HTTP 400
```

### Giờ mới ngoài khung hợp lệ (#11 -> 12:00 -> 400)
```powershell
'{"newDate":"2026-12-28","newStartTime":"12:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/11/reschedule"
```
```text
{"error":"newStartTime must be a slot at :00 or :30, 08:00-11:30 or 13:30-16:30"}
HTTP 400
```

### Trùng y hệt ngày & giờ hiện tại (#11 -> 2026-12-29 08:00 -> 400)
```powershell
'{"newDate":"2026-12-29","newStartTime":"08:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/11/reschedule"
```
```text
{"error":"New date and time must be different from current schedule"}
HTTP 400
```

### Lịch đã qua (#10 ngày 2026-12-20 -> 409)
```powershell
'{"newDate":"2026-12-28","newStartTime":"09:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/10/reschedule"
```
```text
{"error":"Past appointments cannot be rescheduled"}
HTTP 409
```

### Xem lịch sử đổi lịch của #4 (GET)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments/4/reschedule-history"
```
```text
{"history":[{"id":2,"appointmentId":4,"oldDate":"2026-12-24","oldStartTime":"09:00","newDate":"2026-12-28","newStartTime":"11:00","fee":35000,"rescheduledDate":"2026-12-23"}]}
HTTP 200
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Hoàn tất khám và báo cáo)

### Kiểm tra health & TODAY
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/health"
```
```text
{"today":"2026-12-23","ok":true}
HTTP 200
```

### Check-in #1 lúc 07:55 trước khi hoàn tất
```powershell
'{"arrivalTime":"07:55"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/1/check-in"
```
```text
{"appointment":{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"07:55","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}}
HTTP 200
```

### Hoàn tất #1 không mã giảm giá (totalAmount=150000)
```powershell
'{}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/1/complete"
```
```text
{"appointment":{"id":1,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Nguyen Van An","appointmentDate":"2026-12-23","startTime":"08:00","consultationFee":150000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"07:55","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":150000,"completedDate":"2026-12-23"}}
HTTP 200
```

### Hoàn tất #9 có HEALTH10 dưới trần (serviceFee=150000 -> giảm 34000, tổng 301000)
```powershell
'{"serviceFee":150000,"discountCode":"HEALTH10"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/9/complete"
```
```text
{"appointment":{"id":9,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Hoang Gia Bao","appointmentDate":"2026-12-23","startTime":"13:30","consultationFee":185000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"13:25","serviceFee":150000,"discountCode":"HEALTH10","discountAmount":34000,"totalAmount":301000,"completedDate":"2026-12-23"}}
HTTP 200
```

### Hoàn tất #3 có HEALTH10 chạm trần (serviceFee=400000 -> giảm 50000, tổng 550000)
```powershell
'{"serviceFee":400000,"discountCode":"HEALTH10"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/3/complete"
```
```text
{"appointment":{"id":3,"doctor":{"id":3,"name":"Le Minh Tuan","specialty":"PEDIATRICS","consultationFee":200000},"patientName":"Le Hoang Nam","appointmentDate":"2026-12-23","startTime":"08:30","consultationFee":200000,"status":"COMPLETED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"08:20","serviceFee":400000,"discountCode":"HEALTH10","discountAmount":50000,"totalAmount":550000,"completedDate":"2026-12-23"}}
HTTP 200
```

### Check-in #2 lúc 09:00 để kiểm thử các ca lỗi hoàn tất
```powershell
'{"arrivalTime":"09:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/check-in"
```
```text
{"appointment":{"id":2,"doctor":{"id":2,"name":"Tran Van Hung","specialty":"GENERAL","consultationFee":185000},"patientName":"Tran Thi Bich","appointmentDate":"2026-12-23","startTime":"09:00","consultationFee":185000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":"09:00","serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}}
HTTP 200
```

### Phí dịch vụ âm (-100 -> 400)
```powershell
'{"serviceFee":-100}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"serviceFee must be a non-negative integer"}
HTTP 400
```

### Phí dịch vụ thập phân (12.5 -> 400)
```powershell
'{"serviceFee":12.5}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"serviceFee must be a non-negative integer"}
HTTP 400
```

### Phí dịch vụ chuỗi số ('10000' -> 400)
```powershell
'{"serviceFee":"10000"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"serviceFee must be a non-negative integer"}
HTTP 400
```

### Phí dịch vụ chuỗi chữ ('abc' -> 400)
```powershell
'{"serviceFee":"abc"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"serviceFee must be a non-negative integer"}
HTTP 400
```

### Mã giảm giá sai chữ thường ('health10' -> 400)
```powershell
'{"discountCode":"health10"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"Invalid discountCode"}
HTTP 400
```

### Mã giảm giá có khoảng trắng đầu (' HEALTH10' -> 400)
```powershell
'{"discountCode":" HEALTH10"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"Invalid discountCode"}
HTTP 400
```

### Mã giảm giá không hợp lệ ('VIP50' -> 400)
```powershell
'{"discountCode":"VIP50"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/2/complete"
```
```text
{"error":"Invalid discountCode"}
HTTP 400
```

### Hoàn tất lịch chưa check-in (#4 BOOKED -> 409)
```powershell
'{"serviceFee":0}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/4/complete"
```
```text
{"error":"Only CHECKED_IN appointments can be completed"}
HTTP 409
```

### Hoàn tất lịch không tồn tại (#999 -> 404)
```powershell
'{"serviceFee":0}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/999/complete"
```
```text
{"error":"Appointment not found"}
HTTP 404
```

### Thử check-in lại lịch đã COMPLETED (#1 -> 409)
```powershell
'{"arrivalTime":"08:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/1/check-in"
```
```text
{"error":"Only BOOKED appointments can be checked in"}
HTTP 409
```

### Thử đổi lịch sau khi đã COMPLETED (#1 -> 409)
```powershell
'{"newDate":"2026-12-28","newStartTime":"08:00"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/1/reschedule"
```
```text
{"error":"Only BOOKED appointments can be rescheduled"}
HTTP 409
```

### Bệnh nhân đến trễ > 15 phút (#12 lúc 10:50 theo Phương án A -> 409)
```powershell
'{"arrivalTime":"10:50"}' | curl.exe -s -w "\nHTTP %{http_code}\n" -X POST -H "Content-Type: application/json" --data-binary "@-" "http://localhost:8080/api/appointments/12/check-in"
```
```text
{"error":"Patient arrived more than 15 minutes late; check-in rejected"}
HTTP 409
```

### Xác nhận #12 vẫn giữ BOOKED, arrivalTime=null
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/appointments?patient=Ly%20Thanh%20Tung"
```
```text
{"appointments":[{"id":12,"doctor":{"id":1,"name":"Nguyen Thi Lan","specialty":"GENERAL","consultationFee":150000},"patientName":"Ly Thanh Tung","appointmentDate":"2026-12-23","startTime":"10:30","consultationFee":150000,"status":"BOOKED","rescheduleCount":0,"rescheduleFee":0,"arrivalTime":null,"serviceFee":0,"discountCode":null,"discountAmount":0,"totalAmount":0,"completedDate":null}]}
HTTP 200
```

### Báo cáo bác sĩ khoảng 2026-12-01..2026-12-31 (đủ 6 bác sĩ theo id tăng dần)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/reports/doctors?from=2026-12-01&to=2026-12-31"
```
```text
{"from":"2026-12-01","to":"2026-12-31","doctors":[{"doctorId":1,"doctorName":"Nguyen Thi Lan","specialty":"GENERAL","completedCount":1,"cancelledCount":1,"revenue":150000},{"doctorId":2,"doctorName":"Tran Van Hung","specialty":"GENERAL","completedCount":3,"cancelledCount":0,"revenue":760000},{"doctorId":3,"doctorName":"Le Minh Tuan","specialty":"PEDIATRICS","completedCount":2,"cancelledCount":1,"revenue":800000},{"doctorId":4,"doctorName":"Pham Thu Trang","specialty":"PEDIATRICS","completedCount":1,"cancelledCount":0,"revenue":580000},{"doctorId":5,"doctorName":"Hoang Duc Minh","specialty":"DERMATOLOGY","completedCount":1,"cancelledCount":1,"revenue":250000},{"doctorId":6,"doctorName":"Vo Ngoc Anh","specialty":"DERMATOLOGY","completedCount":1,"cancelledCount":0,"revenue":368000}]}
HTTP 200
```

### Báo cáo bác sĩ khoảng không có lịch (2026-12-20..2026-12-21 -> đủ 6 bác sĩ = 0)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/reports/doctors?from=2026-12-20&to=2026-12-21"
```
```text
{"from":"2026-12-20","to":"2026-12-21","doctors":[{"doctorId":1,"doctorName":"Nguyen Thi Lan","specialty":"GENERAL","completedCount":0,"cancelledCount":0,"revenue":0},{"doctorId":2,"doctorName":"Tran Van Hung","specialty":"GENERAL","completedCount":0,"cancelledCount":0,"revenue":0},{"doctorId":3,"doctorName":"Le Minh Tuan","specialty":"PEDIATRICS","completedCount":0,"cancelledCount":0,"revenue":0},{"doctorId":4,"doctorName":"Pham Thu Trang","specialty":"PEDIATRICS","completedCount":0,"cancelledCount":0,"revenue":0},{"doctorId":5,"doctorName":"Hoang Duc Minh","specialty":"DERMATOLOGY","completedCount":0,"cancelledCount":0,"revenue":0},{"doctorId":6,"doctorName":"Vo Ngoc Anh","specialty":"DERMATOLOGY","completedCount":0,"cancelledCount":0,"revenue":0}]}
HTTP 200
```

### Báo cáo sai tham số from > to (400)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/reports/doctors?from=2026-12-31&to=2026-12-01"
```
```text
{"error":"from must not be after to"}
HTTP 400
```

### Báo cáo thiếu tham số to (400)
```powershell
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/reports/doctors?from=2026-12-01"
```
```text
{"error":"to must be a valid YYYY-MM-DD date"}
HTTP 400
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `sample-agent.diff` dòng 354: `if (appointment.getRescheduleCount() > MAX_RESCHEDULE_COUNT)` (với `MAX_RESCHEDULE_COUNT = 2`) | Lỗi biên `>` thay vì `>=` khiến lịch đã đổi đủ 2 lần (`2 > 2` là `false`) vẫn được phép đổi **lần thứ 3** (tăng `rescheduleCount` lên `3`) thay vì bị từ chối `409 Conflict`. Ví dụ trên `init.sql`: lịch `#8` (`Nguyen Thu Ha`, `2026-12-28 15:00`, `BOOKED`, `reschedule_count = 2`, `reschedule_fee = 48000`) gọi `POST /api/appointments/8/reschedule` vẫn trả `200` và cho đổi lần 3 thay vì trả `409`. | Đổi điều kiện thành `if (appointment.getRescheduleCount() >= MAX_RESCHEDULE_COUNT)` để chặn ngay khi đã đạt 2 lần đổi (`409 Conflict`). |
| 2 | `sample-agent.diff` dòng 159–160 & dòng 358–360: `appointmentRepository.findByDoctorIdAndAppointmentDateAndStartTime(doctorId, newDate, newStartTime).stream().anyMatch(other -> !other.getId().equals(appointment.getId()))` | Truy vấn không lọc trạng thái giữ chỗ, nên coi cả lịch đã huỷ (`CANCELLED`) là đang chiếm khung giờ (sai quy tắc chỉ `BOOKED`, `CHECKED_IN`, `COMPLETED` giữ chỗ). Ví dụ trên `init.sql`: bác sĩ `#5` (`Hoang Duc Minh`) ngày `2026-12-27 14:00` có lịch `#7` đang `CANCELLED`; khi đổi lịch `#6` (`Vu Ngoc Mai`, cùng bác sĩ `#5`) sang `2026-12-27 14:00`, mã lỗi trả `409 Conflict` thay vì cho đổi thành công (`200`). | Tái sử dụng `hasConflict(doctorId, appointment.getId(), newDate, newStartTime)` để chỉ kiểm tra trùng với các lịch có `status` thuộc `SLOT_HOLDING_STATUSES` (`BOOKED`, `CHECKED_IN`, `COMPLETED`) và loại trừ chính lịch đang đổi, bỏ qua `CANCELLED`. |
| 3 | `sample-agent.diff` dòng 367: `int fee = appointment.getConsultationFee() * percent / 100 / 1000 * 1000;` | Phép chia số nguyên Java luôn cắt phần lẻ (làm tròn xuống / floor) thay vì làm tròn nghìn đồng `HALF_UP` (`>= 500` lên, `< 500` xuống), làm hụt 1.000 VND ở các ca có phần lẻ `>= 500`. Ví dụ trên `init.sql` (`TODAY = 2026-12-23`): lịch `#4` (`consultation_fee = 230000`, báo trước 1 ngày → `15%`, phí thô `34.500`) bị tính thành `34.000` thay vì `35.000`; tương tự `#6` (`250.000 * 15% = 37.500` → ra `37.000` thay vì `38.000`) và `#2` (`185.000 * 30% = 55.500` → ra `55.000` thay vì `56.000`). | Dùng `BigDecimal` kết hợp `RoundingMode.HALF_UP`: `BigDecimal.valueOf(appointment.getConsultationFee()).multiply(BigDecimal.valueOf(percent)).divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP).divide(BigDecimal.valueOf(1000), 0, RoundingMode.HALF_UP).intValueExact() * 1000`. |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

```text
$ git log --oneline
9072b6f feat: add appointment completion, discount and doctor report (4.3)
40a34c7 feat: implement appointment reschedule with fee and history (4.2)
33ba798 feat: fix search, add specialty filter and check-in (4.1)
e36c163 docs: add AGENTS.md, spec.md, and plan.md
7c7ddbf chore: initial starter-kit

$ git diff --stat 7c7ddbf HEAD
 AGENTS.md                                          |  37 ++
 .../clinicq/controller/AppointmentController.java  |  34 +-
 .../com/clinicq/controller/ReportController.java   |  25 ++
 .../main/java/com/clinicq/dto/CheckInRequest.java  |  13 +
 .../java/com/clinicq/dto/DoctorReportItem.java     |  34 ++
 .../java/com/clinicq/dto/DoctorReportResponse.java |  20 +
 .../com/clinicq/dto/RescheduleHistoryItem.java     |  63 +++
 .../java/com/clinicq/dto/RescheduleRequest.java    |  22 +
 .../java/com/clinicq/dto/RescheduleResponse.java   |  29 ++
 .../model/AppointmentRescheduleHistory.java        |  59 +++
 .../clinicq/repository/AppointmentRepository.java  |   9 +
 .../AppointmentRescheduleHistoryRepository.java    |  10 +
 .../com/clinicq/service/AppointmentService.java    | 283 +++++++++++-
 clinicq-booking/frontend/src/App.jsx               | 475 ++++++++++++++++++++-
 .../frontend/src/api/appointmentsApi.js            |  44 +-
 clinicq-booking/frontend/src/styles.css            |  25 ++
 docs/plan.md                                       |  81 ++++
 docs/spec.md                                       | 184 ++++++++
 18 files changed, 1438 insertions(+), 9 deletions(-)

$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean

$ npm run build   # tại clinicq-booking/frontend
> clinicq-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 32 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.42 kB │ gzip:  0.29 kB
dist/assets/index-CeyPTGz7.css    1.51 kB │ gzip:  0.63 kB
dist/assets/index-CZKFjljW.js   155.44 kB │ gzip: 49.30 kB
✓ built in 958ms
```

**Nhận xét phạm vi sửa:** Toàn bộ thay đổi chỉ nằm đúng trong tài liệu (`AGENTS.md`, `docs/`, `submission.md`) và mã nguồn Backend/Frontend phục vụ các mục 4.1–4.3; không có tệp nào bị sửa ngoài phạm vi (đặc biệt `sample-agent.diff` và `clinicq-booking/database/init.sql` còn nguyên gốc, còn `.env`, `.idea/`, `evidence-submission.md`, `backend/build/`, `backend/.gradle/`, `frontend/node_modules/`, `frontend/dist/` không bị đưa lên Git).