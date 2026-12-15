<?php
// Reads one value from config/config.php (never committed; see config.example.php).
class Config {
    private static ?array $values = null;

    public static function get(string $key, mixed $default = null): mixed {
        if (self::$values === null) {
            $file = __DIR__ . '/../config/config.php';
            self::$values = is_file($file) ? require $file : [];
        }
        return self::$values[$key] ?? $default;
    }

    public static function jwtSecret(): string {
        $secret = (string)self::get('jwt_secret', '');
        if (strlen($secret) < 32) {
            throw new RuntimeException('Set jwt_secret (at least 32 characters) in config/config.php.');
        }
        return $secret;
    }

    public static function jwtExpiration(): int {
        return max(60, (int)self::get('jwt_expiration', 60 * 60 * 24));
    }
}
