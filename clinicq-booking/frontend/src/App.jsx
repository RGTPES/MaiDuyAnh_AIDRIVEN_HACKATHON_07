import { useEffect, useState } from "react";
import {
  checkInAppointment,
  createAppointment,
  fetchAppointments,
  fetchDoctors,
  fetchHealth,
  fetchRescheduleHistory,
  rescheduleAppointment,
} from "./api/appointmentsApi";

const SLOT_TIMES = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const INITIAL_FORM = {
  doctorId: "1",
  patientName: "",
  appointmentDate: "2026-12-28",
  startTime: "08:00",
};

const STATUS_LABELS = {
  BOOKED: "Đã đặt",
  CHECKED_IN: "Đã đến",
  COMPLETED: "Khám xong",
  CANCELLED: "Đã huỷ",
};

const SPECIALTY_LABELS = {
  GENERAL: "Nội tổng quát (GENERAL)",
  PEDIATRICS: "Nhi khoa (PEDIATRICS)",
  DERMATOLOGY: "Da liễu (DERMATOLOGY)",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

export default function App() {
  const [today, setToday] = useState("...");
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", specialty: "", patient: "" });
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [historyView, setHistoryView] = useState(null);
  const [banner, setBanner] = useState(null);

  const isTodayLoaded = /^\d{4}-\d{2}-\d{2}$/.test(today);

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, listData] = await Promise.all([fetchHealth(), fetchAppointments(nextFilters)]);
      setToday(healthData.today);
      setAppointments(listData.appointments);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
    fetchDoctors()
      .then((data) => setDoctors(data.doctors))
      .catch((err) => setBanner({ type: "err", text: err.message }));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createAppointment({ ...form, doctorId: Number(form.doctorId) });
      setBanner({ type: "ok", text: `Đã đặt lịch #${data.appointment.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  async function handleCheckIn(event) {
    event.preventDefault();
    if (!checkInTarget) return;
    try {
      const data = await checkInAppointment(checkInTarget.id, checkInTarget.arrivalTime);
      setBanner({
        type: "ok",
        text: `Đã check-in lịch #${data.appointment.id} lúc ${data.appointment.arrivalTime}`,
      });
      setCheckInTarget(null);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleReschedule(event) {
    event.preventDefault();
    if (!rescheduleTarget) return;
    try {
      const data = await rescheduleAppointment(rescheduleTarget.id, {
        newDate: rescheduleTarget.newDate,
        newStartTime: rescheduleTarget.newStartTime,
      });
      setBanner({
        type: "ok",
        text: `Đã đổi lịch #${data.appointment.id} sang ${data.appointment.appointmentDate} ${data.appointment.startTime} (Phí lần này: ${money(data.fee)})`,
      });
      setHistoryView({
        appointmentId: data.appointment.id,
        patientName: data.appointment.patientName,
        items: data.history || [],
      });
      setRescheduleTarget(null);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleViewHistory(appointment) {
    try {
      const data = await fetchRescheduleHistory(appointment.id);
      setHistoryView({
        appointmentId: appointment.id,
        patientName: appointment.patientName,
        items: data.history || [],
      });
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>ClinicQ</h1>
      <div className="meta">Quản lý lịch khám phòng khám · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Đặt lịch khám</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} - {doctor.specialty} ({money(doctor.consultationFee)})
              </option>
            ))}
          </select>
          <input
            placeholder="Tên bệnh nhân"
            value={form.patientName}
            onChange={(e) => setForm({ ...form, patientName: e.target.value })}
          />
          <span />
          <label>
            Ngày hẹn{" "}
            <input type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} />
          </label>
          <label>
            Giờ{" "}
            <select value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })}>
              {SLOT_TIMES.map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </label>
          <button type="submit">Đặt lịch</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-row">
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select value={filters.specialty} onChange={(e) => changeFilter("specialty", e.target.value)}>
            <option value="">Tất cả chuyên khoa</option>
            {Object.entries(SPECIALTY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <input
            placeholder="Tìm tên bệnh nhân"
            value={filters.patient}
            onChange={(e) => changeFilter("patient", e.target.value)}
          />
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Bác sĩ</th>
              <th>Chuyên khoa</th>
              <th>Bệnh nhân</th>
              <th>Ngày hẹn</th>
              <th>Giờ</th>
              <th>Giờ đến</th>
              <th>Phí khám</th>
              <th>Phí đổi (lần)</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>{appointment.id}</td>
                <td>{appointment.doctor?.name}</td>
                <td>{SPECIALTY_LABELS[appointment.doctor?.specialty] || appointment.doctor?.specialty || "—"}</td>
                <td>{appointment.patientName}</td>
                <td>{appointment.appointmentDate}</td>
                <td>{appointment.startTime}</td>
                <td>{appointment.arrivalTime || "—"}</td>
                <td>{money(appointment.consultationFee)}</td>
                <td>
                  {money(appointment.rescheduleFee)} ({appointment.rescheduleCount || 0}/2)
                </td>
                <td>{STATUS_LABELS[appointment.status] || appointment.status}</td>
                <td>
                  <div className="action-group">
                    {appointment.status === "BOOKED" &&
                      isTodayLoaded &&
                      appointment.appointmentDate === today &&
                      (checkInTarget?.id === appointment.id ? (
                        <form className="inline-form" onSubmit={handleCheckIn}>
                          <input
                            className="time-input"
                            type="text"
                            placeholder="HH:mm"
                            value={checkInTarget.arrivalTime}
                            onChange={(e) =>
                              setCheckInTarget({ ...checkInTarget, arrivalTime: e.target.value })
                            }
                          />
                          <button className="small" type="submit">Xác nhận</button>
                          <button
                            className="small secondary"
                            type="button"
                            onClick={() => setCheckInTarget(null)}
                          >
                            Huỷ
                          </button>
                        </form>
                      ) : (
                        <button
                          className="small"
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(null);
                            setCheckInTarget({
                              id: appointment.id,
                              arrivalTime: appointment.startTime,
                            });
                          }}
                        >
                          Check-in
                        </button>
                      ))}

                    {appointment.status === "BOOKED" &&
                      isTodayLoaded &&
                      appointment.appointmentDate >= today && (
                        <button
                          className="small"
                          type="button"
                          onClick={() => {
                            setCheckInTarget(null);
                            setRescheduleTarget({
                              id: appointment.id,
                              patientName: appointment.patientName,
                              oldDate: appointment.appointmentDate,
                              oldStartTime: appointment.startTime,
                              newDate:
                                appointment.appointmentDate > today
                                  ? appointment.appointmentDate
                                  : "",
                              newStartTime: appointment.startTime,
                            });
                          }}
                        >
                          Đổi lịch
                        </button>
                      )}

                    <button
                      className="small secondary"
                      type="button"
                      onClick={() => handleViewHistory(appointment)}
                    >
                      Lịch sử
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rescheduleTarget && (
          <div className="sub-panel">
            <div className="sub-panel-header">
              <strong>
                Đổi lịch #{rescheduleTarget.id} — {rescheduleTarget.patientName} (Hiện tại:{" "}
                {rescheduleTarget.oldDate} {rescheduleTarget.oldStartTime})
              </strong>
              <button
                className="small secondary"
                type="button"
                onClick={() => setRescheduleTarget(null)}
              >
                Đóng
              </button>
            </div>
            <form className="inline-reschedule-form" onSubmit={handleReschedule}>
              <label>
                Ngày mới{" "}
                <input
                  type="date"
                  value={rescheduleTarget.newDate}
                  onChange={(e) =>
                    setRescheduleTarget({ ...rescheduleTarget, newDate: e.target.value })
                  }
                />
              </label>
              <label>
                Giờ mới{" "}
                <select
                  value={rescheduleTarget.newStartTime}
                  onChange={(e) =>
                    setRescheduleTarget({ ...rescheduleTarget, newStartTime: e.target.value })
                  }
                >
                  {SLOT_TIMES.map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </label>
              <button className="small" type="submit">Xác nhận đổi lịch</button>
              <button
                className="small secondary"
                type="button"
                onClick={() => setRescheduleTarget(null)}
              >
                Huỷ
              </button>
            </form>
          </div>
        )}

        {historyView && (
          <div className="sub-panel">
            <div className="sub-panel-header">
              <strong>
                Lịch sử đổi lịch #{historyView.appointmentId} — {historyView.patientName}
              </strong>
              <button
                className="small secondary"
                type="button"
                onClick={() => setHistoryView(null)}
              >
                Đóng
              </button>
            </div>
            {historyView.items.length === 0 ? (
              <div className="meta">Chưa có lịch sử đổi lịch.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Ngày đổi</th>
                    <th>Lịch cũ</th>
                    <th>Lịch mới</th>
                    <th>Phí đổi</th>
                  </tr>
                </thead>
                <tbody>
                  {historyView.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.rescheduledDate}</td>
                      <td>{item.oldDate} {item.oldStartTime}</td>
                      <td>{item.newDate} {item.newStartTime}</td>
                      <td>{money(item.fee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
