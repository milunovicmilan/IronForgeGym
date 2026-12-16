<?php
// Authorization: a reusable role check. Wrong role -> 403.
// Always runs AFTER AuthMiddleware, which puts the user from the token into Flight::get('user').
class RoleMiddleware {
    private array $allowedRoles;

    public function __construct(array $allowedRoles) {
        $this->allowedRoles = $allowedRoles;
    }

    public function before($params) {
        $user = Flight::get('user');
        // Strict comparison: a missing role (null) is never allowed (deny by default).
        if (!in_array($user['role'] ?? null, $this->allowedRoles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}
