# AGENTS.md — ClinicQ Booking Project Conventions

## 1. Tech Stack & Layout
- **Backend**: `clinicq-booking/backend` — Java 17, Spring Boot 3, Gradle, MySQL 8 (`clinicq_db`). Root package: `com.clinicq`.
- **Frontend**: `clinicq-booking/frontend` — React 18, Vite, vanilla CSS (`src/styles.css`).
- **Database seed**: `clinicq-booking/database/init.sql` (6 doctors, 22 sample appointments).
- **Documentation**: `docs/spec.md` (API & business specification), `docs/plan.md` (step-by-step execution plan).

## 2. Hard Boundaries (DO NOT VIOLATE)
- **Never edit** `sample-agent.diff`, `clinicq-booking/database/init.sql`, or `CLINICQ_TODAY=2026-12-23` in `clinicq-booking/.env`.
- **Never commit** `.env`, `backend/build/`, `backend/.gradle/`, `frontend/node_modules/`, or `frontend/dist/`.
- **Never use `LocalDate.now()`** in the Backend. Every reference to "today" MUST read from `clinicq.today` (`CLINICQ_TODAY`, injected via `@Value("${clinicq.today:2026-12-23}")` / `AppointmentService.getToday()`).
- **Never hardcode** doctor/appointment IDs, dates, times, or fee amounts inside business logic.
- **Never scan or read** `node_modules/`, `backend/build/`, `backend/.gradle/`, `frontend/dist/`, `package-lock.json`, or `.env`.
- **Keep `git diff --stat` focused** on the current step. Do not break existing features (listing doctors, booking appointments, slot conflict prevention, status filtering).
- **Never fabricate test outputs or evidence.** All reported checks and `submission.md` evidence must come from real runs against raw `init.sql`.

## 3. Verifiable Engineering Rules
- **Naming**: All new files, classes, DTOs, methods, variables, DB tables, and columns MUST use meaningful English names.
- **Error Format**: All API errors MUST return JSON `{ "error": "..." }` via `ApiException` and `GlobalExceptionHandler`:
  - `400 Bad Request`: invalid format/value, missing required parameter/field, JSON type/coercion mismatch.
  - `404 Not Found`: target doctor or appointment ID does not exist.
  - `409 Conflict`: invalid appointment state or business rule violation (slot conflict, max reschedules, late > 15 min, wrong date for check-in, etc.).
- **Valid Time Slots**: 30-minute intervals, minute MUST be `00` or `30`, morning `08:00`–`11:30`, afternoon `13:30`–`16:30` (`12:00`, `13:00`, `09:15`, `17:00` -> `400`).
- **Slot-Holding Statuses**: `BOOKED`, `CHECKED_IN`, `COMPLETED` hold a doctor's slot; `CANCELLED` never holds a slot.
- **Monetary Rounding (1,000 VND)**: MUST use `java.math.BigDecimal` with `RoundingMode.HALF_UP` (`>= 500` rounds up, `< 500` rounds down; e.g., `34,500 -> 35,000`, `32,250 -> 32,000`). Never use `float` or `double` for money calculations.
- **Reschedule History Persistence**: MUST be modeled as a JPA `@Entity` (`appointment_reschedule_history`) so `spring.jpa.hibernate.ddl-auto=update` creates the table automatically when re-importing raw `init.sql`.
- **Strict JSON Input Rules**:
  - `serviceFee`: optional (`null` defaults to `0`), MUST be a non-negative integer (`>= 0`). Reject decimals (`12.5`), numeric strings (`"10000"`), booleans, and negatives with `400`.
  - `discountCode`: optional (`null` or `""` means no discount). Case-sensitive with NO trimming: only exact `"HEALTH10"` is accepted; any other string (including `"health10"`, `" HEALTH10"`, `" "`) -> `400`.
  - Dates (`appointmentDate`, `newDate`, `from`, `to`): strict `YYYY-MM-DD` and calendar-valid.
  - Times (`startTime`, `newStartTime`, `arrivalTime`): strict `HH:mm` (`^\d{2}:\d{2}$`).

## 4. Build Verification Commands
Run short compile/build checks only (do not leave background dev servers running in agent loops):
- **Backend**: `cd clinicq-booking/backend` then `.\gradlew.bat compileJava`
- **Frontend**: `cd clinicq-booking/frontend` then `npm run build`
