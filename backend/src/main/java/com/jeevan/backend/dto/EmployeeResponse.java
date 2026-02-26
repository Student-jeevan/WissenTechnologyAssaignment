package com.jeevan.backend.dto;

import com.jeevan.backend.model.Employee;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class EmployeeResponse {
    private Long id;
    private String employeeId;
    private String email;
    private String role;
    private Integer batch;
    private String status;

    public static EmployeeResponse fromEntity(Employee employee) {
        return EmployeeResponse.builder()
                .id(employee.getId())
                .employeeId(employee.getEmployeeId())
                .email(employee.getEmail())
                .role(employee.getRole().name())
                .batch(employee.getBatch())
                .status(employee.getStatus() != null ? employee.getStatus().name() : null)
                .build();
    }
}
