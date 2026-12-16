<?php
// Presentation only: read the request, call a service, return JSON.
// Logged-in users: the bookings and memberships of ONE user. A user may only ask for their own id (403 otherwise).
Flight::group('', function () {
    Flight::route('GET /users/@id:[0-9]+/bookings', function ($id) { Flight::json(Flight::bookingService()->getByUser($id, Flight::get('user'))); });
    Flight::route('GET /users/@id:[0-9]+/memberships', function ($id) { Flight::json(Flight::userMembershipService()->getByUser($id, Flight::get('user'))); });
    Flight::route('GET /users/@id:[0-9]+/active-membership', function ($id) { Flight::json(Flight::userMembershipService()->getActive($id, Flight::get('user'))); });
}, [new AuthMiddleware()]);

// Admins only: managing user accounts. A user edits their own account through /auth/me.
Flight::group('', function () {
    Flight::route('GET /users', function () { Flight::json(Flight::userService()->getAll()); });
    Flight::route('GET /users/@id:[0-9]+', function ($id) { Flight::json(Flight::userService()->getById($id)); });
    Flight::route('POST /users', function () { Flight::json(Flight::userService()->create(RequestBody::json()), 201); });
    Flight::route('PUT|PATCH /users/@id:[0-9]+', function ($id) { Flight::json(Flight::userService()->update($id, RequestBody::json(), Flight::get('user'))); });
    Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
        Flight::userService()->delete($id, Flight::get('user'));
        Flight::json(['message' => 'User deleted.']);
    });
}, [new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);
