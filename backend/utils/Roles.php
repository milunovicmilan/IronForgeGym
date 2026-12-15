<?php
// The roles of the application. They must match the ENUM of the column users.role.
class Roles {
    const ADMIN = 'admin';
    const USER = 'user';

    public static function all(): array {
        return [self::ADMIN, self::USER];
    }
}
