<?php
// Presentation only: read the request, call a service, return JSON.
// Logged-in users: admins see and manage every membership, a user only their own (checked in UserMembershipService).
Flight::group('', function () {
    Flight::route('GET /user-memberships', function () { Flight::json(Flight::userMembershipService()->getAllFor(Flight::get('user'))); });
    Flight::route('GET /user-memberships/@id:[0-9]+', function ($id) { Flight::json(Flight::userMembershipService()->getByIdFor($id, Flight::get('user'))); });
    // A user chooses a plan for themselves; an admin may assign one to anybody.
    Flight::route('POST /user-memberships', function () { Flight::json(Flight::userMembershipService()->create(RequestBody::json(), Flight::get('user')), 201); });

    // Admins only.
    Flight::group('', function () {
        Flight::route('PUT|PATCH /user-memberships/@id:[0-9]+', function ($id) { Flight::json(Flight::userMembershipService()->update($id, RequestBody::json())); });
        Flight::route('DELETE /user-memberships/@id:[0-9]+', function ($id) {
            Flight::userMembershipService()->delete($id);
            Flight::json(['message' => 'User membership deleted.']);
        });
    }, [new RoleMiddleware([Roles::ADMIN])]);
}, [new AuthMiddleware()]);
