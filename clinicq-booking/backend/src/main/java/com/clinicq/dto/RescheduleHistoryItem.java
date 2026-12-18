package com.clinicq.dto;

import com.clinicq.model.AppointmentRescheduleHistory;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.LocalTime;

public class RescheduleHistoryItem {
  private final Long id;
  private final Long appointmentId;
  private final LocalDate oldDate;

  @JsonFormat(pattern = "HH:mm")
  private final LocalTime oldStartTime;

  private final LocalDate newDate;

  @JsonFormat(pattern = "HH:mm")
  private final LocalTime newStartTime;

  private final int fee;
  private final LocalDate rescheduledDate;

  public RescheduleHistoryItem(
      Long id,
      Long appointmentId,
      LocalDate oldDate,
      LocalTime oldStartTime,
      LocalDate newDate,
      LocalTime newStartTime,
      int fee,
      LocalDate rescheduledDate) {
    this.id = id;
    this.appointmentId = appointmentId;
    this.oldDate = oldDate;
    this.oldStartTime = oldStartTime;
    this.newDate = newDate;
    this.newStartTime = newStartTime;
    this.fee = fee;
    this.rescheduledDate = rescheduledDate;
  }

  public static RescheduleHistoryItem from(AppointmentRescheduleHistory entity) {
    return new RescheduleHistoryItem(
        entity.getId(),
        entity.getAppointment().getId(),
        entity.getOldDate(),
        entity.getOldStartTime(),
        entity.getNewDate(),
        entity.getNewStartTime(),
        entity.getFee(),
        entity.getRescheduledDate());
  }

  public Long getId() { return id; }
  public Long getAppointmentId() { return appointmentId; }
  public LocalDate getOldDate() { return oldDate; }
  public LocalTime getOldStartTime() { return oldStartTime; }
  public LocalDate getNewDate() { return newDate; }
  public LocalTime getNewStartTime() { return newStartTime; }
  public int getFee() { return fee; }
  public LocalDate getRescheduledDate() { return rescheduledDate; }
}
