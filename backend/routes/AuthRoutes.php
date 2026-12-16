<?php
// Public: a visitor who is not logged in has no token yet.
Flight::route('POST /auth/register', function () { Flight::json(Flight::authService()->register(RequestBody::json()), 201); });
Flight::route('POST /auth/login', function () { Flight::json(Flight::authService()->login(RequestBody::json())); });

// Logged-in user: their own account. The user comes from the token, never from the URL or the body.
Flight::group('', function () {
    Flight::route('GET /auth/me', function () { Flight::json(Flight::authService()->me(Flight::get('user'))); });
    Flight::route('PUT|PATCH /auth/me', function () { Flight::json(Flight::authService()->updateMe(Flight::get('user'), RequestBody::json())); });
}, [new AuthMiddleware()]);
