package com.jeevan.backend.service;

import com.jeevan.backend.dto.AuthResponse;
import com.jeevan.backend.dto.LoginRequest;
import com.jeevan.backend.dto.SignupRequest;
import com.jeevan.backend.exception.DuplicateResourceException;
import com.jeevan.backend.exception.InvalidCredentialsException;
import com.jeevan.backend.model.Employee;
import com.jeevan.backend.model.Role;
import com.jeevan.backend.repository.EmployeeRepository;
import com.jeevan.backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtUtil jwtUtil;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request) {
        Employee employee = employeeRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), employee.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        if (employee.getRole() == Role.EMPLOYEE && employee.getBatch() == null) {
            throw new InvalidCredentialsException("Batch not assigned yet. Contact admin.");
        }
        if (employee.getRole() == Role.EMPLOYEE &&
                employee.getStatus() != com.jeevan.backend.model.Status.ACTIVE) {
            throw new InvalidCredentialsException("Your account is pending or not active. Contact admin.");
        }

        String token = jwtUtil.generateToken(employee);

        return AuthResponse.builder()
                .token(token)
                .employeeId(employee.getEmployeeId())
                .email(employee.getEmail())
                .role(employee.getRole().name())
                .build();
    }

    public void signup(SignupRequest request) {
        if (employeeRepository.findByEmployeeId(request.getEmployeeId()).isPresent()) {
            throw new DuplicateResourceException("Employee ID already exists");
        }
        if (employeeRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateResourceException("Email already exists");
        }

        Employee employee = Employee.builder()
                .employeeId(request.getEmployeeId())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.EMPLOYEE)
                .status(com.jeevan.backend.model.Status.PENDING)
                .batch(null)
                .build();

        employeeRepository.save(employee);
    }
}
