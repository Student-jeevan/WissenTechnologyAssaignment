package com.jeevan.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "daily_seat_availability")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailySeatAvailability {
    @Id
    @Column(nullable = false, unique = true)
    private LocalDate date;

    @Column(nullable = false)
    private Integer designatedAvailable;

    @Column(nullable = false)
    private Integer floaterAvailable;

    @Version
    private Long version;
}
