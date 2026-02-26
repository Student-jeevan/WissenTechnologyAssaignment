package com.jeevan.backend.controller;

import com.jeevan.backend.dto.BookingRequest;
import com.jeevan.backend.exception.SeatUnavailableException;
import com.jeevan.backend.model.Booking;
import com.jeevan.backend.model.DailySeatAvailability;
import com.jeevan.backend.service.AvailabilityService;
import com.jeevan.backend.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final AvailabilityService availabilityService;

    @GetMapping("/availability/{date}")
    public ResponseEntity<DailySeatAvailability> getAvailability(@PathVariable String date) {
        return ResponseEntity.ok(availabilityService.getAvailability(LocalDate.parse(date)));
    }

    @PostMapping("/book")
    public ResponseEntity<?> bookSeat(@RequestBody BookingRequest request, Authentication authentication) {
        try {
            Booking booking = bookingService.bookSeat(authentication.getName(), request);
            return ResponseEntity.ok(booking);
        } catch (SeatUnavailableException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelBooking(@RequestParam Long bookingId, Authentication authentication) {
        try {
            bookingService.cancelBooking(authentication.getName(), bookingId);
            return ResponseEntity.ok("Booking cancelled successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<Booking>> getMyBookings(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getMyBookings(authentication.getName()));
    }
}
