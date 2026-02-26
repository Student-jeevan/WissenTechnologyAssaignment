package com.jeevan.backend.service;

import com.jeevan.backend.model.DailySeatAvailability;
import com.jeevan.backend.repository.DailySeatAvailabilityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AvailabilityService {

    private final DailySeatAvailabilityRepository availabilityRepository;

    public DailySeatAvailability getAvailability(LocalDate date) {
        return availabilityRepository.findById(date)
                .orElseGet(() -> DailySeatAvailability.builder()
                        .date(date)
                        .designatedAvailable(40)
                        .floaterAvailable(10)
                        .build());
    }

    public DailySeatAvailability getAvailabilityForUpdate(LocalDate date) {
        return availabilityRepository.findByDateForUpdate(date)
                .orElseGet(() -> {
                    DailySeatAvailability newAvailability = DailySeatAvailability.builder()
                            .date(date)
                            .designatedAvailable(40)
                            .floaterAvailable(10)
                            .build();
                    return availabilityRepository.save(newAvailability);
                });
    }

    public DailySeatAvailability save(DailySeatAvailability availability) {
        return availabilityRepository.save(availability);
    }
}
