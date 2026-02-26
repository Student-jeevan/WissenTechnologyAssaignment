package com.jeevan.backend.controller;

import com.jeevan.backend.dto.EmployeeResponse;
import com.jeevan.backend.model.Employee;
import com.jeevan.backend.model.Status;
import com.jeevan.backend.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/users")
@RequiredArgsConstructor
public class AdminController {

    private final EmployeeRepository employeeRepository;

    @GetMapping("/pending")
    public ResponseEntity<List<EmployeeResponse>> getPendingUsers() {
        List<EmployeeResponse> pendingUsers = employeeRepository.findByStatus(Status.PENDING).stream()
                .map(EmployeeResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(pendingUsers);
    }
    @PutMapping("/{id}/assign-batch")
    public ResponseEntity<String> assignBatch(@PathVariable Long id, @RequestBody Map<String, Integer> request) {
        Integer batch = request.get("batch");
        if (batch == null || (batch != 1 && batch != 2)) {
            return ResponseEntity.badRequest().body("Batch must be 1 or 2");
        }

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        employee.setBatch(batch);
        employee.setStatus(Status.ACTIVE);
        employeeRepository.save(employee);

        return ResponseEntity.ok("Batch assigned successfully. User is now active.");
    }
}
