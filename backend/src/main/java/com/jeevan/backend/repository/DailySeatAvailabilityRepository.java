package com.jeevan.backend.repository;

import com.jeevan.backend.model.DailySeatAvailability;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Optional;

public interface DailySeatAvailabilityRepository extends JpaRepository<DailySeatAvailability, LocalDate> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DailySeatAvailability d WHERE d.date = :date")
    Optional<DailySeatAvailability> findByDateForUpdate(@Param("date") LocalDate date);
}
