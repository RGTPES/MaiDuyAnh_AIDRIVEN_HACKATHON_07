package com.clinicq.controller;

import com.clinicq.dto.CheckInRequest;
import com.clinicq.dto.CreateAppointmentRequest;
import com.clinicq.dto.RescheduleHistoryItem;
import com.clinicq.dto.RescheduleRequest;
import com.clinicq.dto.RescheduleResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.clinicq.model.Appointment;
import com.clinicq.service.AppointmentService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
  private final AppointmentService appointmentService;

  public AppointmentController(AppointmentService appointmentService) {
    this.appointmentService = appointmentService;
  }

  @GetMapping
  public Map<String, List<Appointment>> listAppointments(
      @RequestParam(required = false) String status,
      @RequestParam(required = false) String specialty,
      @RequestParam(required = false) String patient) {
    return Map.of("appointments", appointmentService.listAppointments(status, specialty, patient));
  }

  @PostMapping
  public ResponseEntity<Map<String, Appointment>> createAppointment(@RequestBody CreateAppointmentRequest request) {
    Appointment created = appointmentService.createAppointment(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("appointment", created));
  }

  @PostMapping("/{id}/check-in")
  public Map<String, Appointment> checkInAppointment(
      @PathVariable Long id,
      @RequestBody(required = false) CheckInRequest request) {
    return Map.of("appointment", appointmentService.checkInAppointment(id, request));
  }

  @PostMapping("/{id}/reschedule")
  public RescheduleResponse rescheduleAppointment(
      @PathVariable Long id,
      @RequestBody(required = false) RescheduleRequest request) {
    return appointmentService.rescheduleAppointment(id, request);
  }

  @GetMapping("/{id}/reschedule-history")
  public Map<String, List<RescheduleHistoryItem>> getRescheduleHistory(@PathVariable Long id) {
    return Map.of("history", appointmentService.getRescheduleHistory(id));
  }

  @PostMapping("/{id}/complete")
  public Map<String, Appointment> completeAppointment(
      @PathVariable Long id,
      @RequestBody(required = false) JsonNode body) {
    return Map.of("appointment", appointmentService.completeAppointment(id, body));
  }
}
