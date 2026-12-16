<?php
ini_set('display_errors', '0');
require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/utils/RequestBody.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

foreach (['user' => 'User', 'category' => 'Category', 'trainer' => 'Trainer', 'class' => 'Class',
          'membership' => 'Membership', 'booking' => 'Booking', 'userMembership' => 'UserMembership',
          'weather' => 'Weather', 'auth' => 'Auth'] as $name => $class) {
    Flight::register($name . 'Service', $class . 'Service');
}

// Global middleware: every request is logged to info.log, every exception becomes JSON (+ error.log).
$requestLogger = new RequestLogMiddleware();
Flight::before('start', function () use ($requestLogger) { $requestLogger->before(); });
$errorHandler = new ErrorMiddleware();
Flight::map('error', [$errorHandler, 'handle']);
Flight::map('notFound', [$errorHandler, 'notFound']);

Flight::route('GET /', function () {
    Flight::json(['app' => 'IronForge Gym API', 'message' => 'The backend is running.', 'docs' => 'public/v1/docs/']);
});

// Every routes file decides which of its routes are public, which need a login (AuthMiddleware)
// and which are for admins only (AuthMiddleware + RoleMiddleware). See the permission matrix in README.md.
foreach (glob(__DIR__ . '/routes/*Routes.php') as $file) { require $file; }
Flight::start();
