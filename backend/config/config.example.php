<?php
// Copy this file to config.php and enter your own values. config.php is never committed.
return [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'port' => getenv('DB_PORT') ?: '3306',
    'database' => getenv('DB_NAME') ?: 'iron_forge_gym',
    'username' => getenv('DB_USER') ?: 'ironforge',
    'password' => getenv('DB_PASSWORD') ?: '',
    // Open-Meteo needs no API key. Maximum total request time, in seconds.
    'weather_timeout' => 5,
    // JWT: signs every login token. In config.php use your own random string of at least 32 characters,
    // e.g. the output of: php -r "echo bin2hex(random_bytes(32));"
    'jwt_secret' => getenv('JWT_SECRET') ?: 'change-me-to-a-long-random-string-of-at-least-32-characters',
    // How long a token is valid, in seconds (24 hours).
    'jwt_expiration' => 60 * 60 * 24,
];
