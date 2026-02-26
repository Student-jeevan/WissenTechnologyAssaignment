package com.jeevan.backend.repository;

import com.jeevan.backend.model.Booking;
import com.jeevan.backend.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    boolean existsByEmployeeIdAndDateAndStatus(Long employeeId, LocalDate date, BookingStatus status);

    List<Booking> findByEmployeeIdOrderByDateDesc(Long employeeId);

    Optional<Booking> findByEmployeeIdAndDateAndStatus(Long employeeId, LocalDate date, BookingStatus status);
}
