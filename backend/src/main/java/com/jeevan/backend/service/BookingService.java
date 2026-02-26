package com.jeevan.backend.service;

import com.jeevan.backend.dto.BookingRequest;
import com.jeevan.backend.exception.SeatUnavailableException;
import com.jeevan.backend.model.*;
import com.jeevan.backend.repository.BookingRepository;
import com.jeevan.backend.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EmployeeRepository employeeRepository;
    private final AvailabilityService availabilityService;

    @Transactional
    public Booking bookSeat(String email, BookingRequest request) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        if (employee.getRole() == Role.ADMIN) {
            throw new AccessDeniedException("Admins are not allowed to book seats");
        }
        LocalDate requestedDate = request.getDate();

        // Rule: No weekends
        if (requestedDate.getDayOfWeek() == DayOfWeek.SATURDAY || requestedDate.getDayOfWeek() == DayOfWeek.SUNDAY) {
            throw new RuntimeException("Cannot book on weekends");
        }

        // Rule: One seat per day
        if (bookingRepository.existsByEmployeeIdAndDateAndStatus(employee.getId(), requestedDate,
                BookingStatus.CONFIRMED)) {
            throw new RuntimeException("You already have a booking for this date");
        }

        DailySeatAvailability availability = availabilityService.getAvailabilityForUpdate(requestedDate);

        if (request.getSeatType() == SeatType.DESIGNATED) {
            // Rule: Up to 14 days in advance
            if (ChronoUnit.DAYS.between(LocalDate.now(), requestedDate) > 14) {
                throw new RuntimeException("Cannot book designated seat more than 14 days in advance");
            }
            if (ChronoUnit.DAYS.between(LocalDate.now(), requestedDate) < 0) {
                throw new RuntimeException("Cannot book designated seat in the past");
            }

            // Rule: Only for working batch
            boolean isBatch1Working = requestedDate.getDayOfWeek() == DayOfWeek.MONDAY ||
                    requestedDate.getDayOfWeek() == DayOfWeek.TUESDAY ||
                    requestedDate.getDayOfWeek() == DayOfWeek.WEDNESDAY;
            boolean isBatch2Working = requestedDate.getDayOfWeek() == DayOfWeek.THURSDAY ||
                    requestedDate.getDayOfWeek() == DayOfWeek.FRIDAY;

            if (employee.getBatch() == null) {
                throw new RuntimeException("Your batch is not assigned yet");
            }

            if ((employee.getBatch() == 1 && !isBatch1Working) ||
                    (employee.getBatch() == 2 && !isBatch2Working)) {
                throw new RuntimeException("Your batch is not eligible to book designated seats on this day");
            }

            if (availability.getDesignatedAvailable() <= 0) {
                throw new SeatUnavailableException("No designated seats available");
            }

            availability.setDesignatedAvailable(availability.getDesignatedAvailable() - 1);

        } else if (request.getSeatType() == SeatType.FLOATER) {
            // Rule: exactly 1 day before
            boolean isExactlyOneDayBefore = requestedDate.minusDays(1).equals(LocalDate.now());

            // Special case logic to allow booking on Friday for Monday is *not* requested
            // explicitly,
            // however if 1 day before is Sunday (weekend), let's strictly stick to what's
            // defined:
            // "Exactly 1 day before" mathematically.
            if (!isExactlyOneDayBefore) {
                throw new RuntimeException("Floater seats can only be booked exactly 1 day before the target date");
            }

            // Rule: After 3 PM
            if (LocalTime.now().isBefore(LocalTime.of(15, 0))) {
                throw new RuntimeException("Floater seats can only be booked after 3:00 PM");
            }

            if (availability.getFloaterAvailable() <= 0) {
                throw new SeatUnavailableException("No floater seats available");
            }

            availability.setFloaterAvailable(availability.getFloaterAvailable() - 1);
        }

        availabilityService.save(availability);

        Booking booking = Booking.builder()
                .employee(employee)
                .date(requestedDate)
                .seatType(request.getSeatType())
                .status(BookingStatus.CONFIRMED)
                .build();

        return bookingRepository.save(booking);
    }

    @Transactional
    public void cancelBooking(String email, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (booking.getEmployee().getRole() == Role.ADMIN) {
            throw new AccessDeniedException("Admins are not allowed to cancel bookings");
        }
        if (!booking.getEmployee().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking already cancelled");
        }

        DailySeatAvailability availability = availabilityService.getAvailabilityForUpdate(booking.getDate());

        if (booking.getSeatType() == SeatType.DESIGNATED) {
            // Business Rule: Released designated seats specifically convert into Floater
            // seats
            // for that day. They DO NOT increase designated availability.
            availability.setFloaterAvailable(availability.getFloaterAvailable() + 1);
        } else {
            // Standard released floater seat
            availability.setFloaterAvailable(availability.getFloaterAvailable() + 1);
        }

        availabilityService.save(availability);
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    public List<Booking> getMyBookings(String email) {
        Employee employee = employeeRepository.findByEmail(email).orElseThrow();
        return bookingRepository.findByEmployeeIdOrderByDateDesc(employee.getId());
    }
}
