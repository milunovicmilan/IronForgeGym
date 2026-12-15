<?php
// Presentation only: read the request, call a service, return JSON.
// Logged-in users: admins see and manage every booking, a user only their own (checked in BookingService).
Flight::group('', function () {
    Flight::route('GET /bookings', function () { Flight::json(Flight::bookingService()->getAllFor(Flight::get('user'))); });
    Flight::route('GET /bookings/@id:[0-9]+', function ($id) { Flight::json(Flight::bookingService()->getByIdFor($id, Flight::get('user'))); });
    Flight::route('POST /bookings', function () { Flight::json(Flight::bookingService()->create(RequestBody::json(), Flight::get('user')), 201); });
    Flight::route('POST /bookings/@id:[0-9]+/cancel', function ($id) { Flight::json(Flight::bookingService()->cancel($id, Flight::get('user'))); });

    // Admins only.
    Flight::group('', function () {
        Flight::route('PUT|PATCH /bookings/@id:[0-9]+', function ($id) { Flight::json(Flight::bookingService()->update($id, RequestBody::json())); });
        Flight::route('DELETE /bookings/@id:[0-9]+', function ($id) {
            Flight::bookingService()->delete($id);
            Flight::json(['message' => 'Booking deleted.']);
        });
    }, [new RoleMiddleware([Roles::ADMIN])]);
}, [new AuthMiddleware()]);
