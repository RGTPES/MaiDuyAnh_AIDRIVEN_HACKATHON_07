package com.clinicq.dto;

import com.clinicq.model.Appointment;
import java.util.List;

public class RescheduleResponse {
  private final Appointment appointment;
  private final int fee;
  private final List<RescheduleHistoryItem> history;

  public RescheduleResponse(
      Appointment appointment, int fee, List<RescheduleHistoryItem> history) {
    this.appointment = appointment;
    this.fee = fee;
    this.history = history;
  }

  public Appointment getAppointment() {
    return appointment;
  }

  public int getFee() {
    return fee;
  }

  public List<RescheduleHistoryItem> getHistory() {
    return history;
  }
}
