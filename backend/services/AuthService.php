<?php
use Firebase\JWT\JWT;

require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../utils/Config.php';
require_once __DIR__ . '/../utils/Roles.php';
require_once __DIR__ . '/../utils/Logger.php';

// Registration, login and the JWT token.
class AuthService {
    private UserService $users;
    private UserDao $userDao;

    public function __construct() {
        $this->users = new UserService();
        $this->userDao = new UserDao();
    }

    public function register(array $data): array {
        Validator::fields($data, ['full_name', 'email', 'password']);
        Validator::required($data, ['full_name', 'email', 'password']);
        // A client can never register as admin: the role is always set here, never read from the body.
        $user = $this->users->create($data + ['role' => Roles::USER, 'join_date' => date('Y-m-d')]);
        Logger::info("REGISTER user={$user['user_id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->createToken($user)];
    }

    public function login(array $data): array {
        Validator::fields($data, ['email', 'password']);
        Validator::required($data, ['email', 'password']);
        $email = is_string($data['email']) ? strtolower(trim($data['email'])) : '';
        $user = $email === '' ? false : $this->userDao->getByEmail($email);
        // The same message for "unknown email" and "wrong password".
        if (!$user || !is_string($data['password']) || !password_verify($data['password'], $user['password_hash'])) {
            Logger::error('LOGIN FAILED email=' . substr(preg_replace('/[^\w.@+-]/', '', $email), 0, 100));
            throw new UnauthorizedException('Invalid email or password.');
        }
        unset($user['password_hash']); // never send the hash to the client
        Logger::info("LOGIN user={$user['user_id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->createToken($user)];
    }

    public function me(array $currentUser): array {
        return $this->users->getById($currentUser['id']);
    }

    /** A user changes their own name, email or password. Role and join date cannot be changed here. */
    public function updateMe(array $currentUser, array $data): array {
        Validator::fields($data, ['full_name', 'email', 'password', 'current_password']);
        $changes = array_intersect_key($data, array_flip(['full_name', 'email', 'password']));
        if (!$changes) { throw new ValidationException('Provide at least one field.'); }
        if (array_key_exists('password', $changes)) {
            $row = $this->userDao->getById($currentUser['id']);
            if (!$row || !is_string($data['current_password'] ?? null) || !password_verify($data['current_password'], $row['password_hash'])) {
                throw new ValidationException('Your current password is not correct.');
            }
        }
        $user = $this->users->update($currentUser['id'], $changes);
        // A new token, because the name or email inside the old one may be out of date.
        return ['user' => $user, 'token' => $this->createToken($user)];
    }

    private function createToken(array $user): string {
        $payload = [
            // Only public data: the payload can be read by anybody (it is signed, not encrypted).
            'user' => ['id' => (int)$user['user_id'], 'email' => $user['email'], 'full_name' => $user['full_name'], 'role' => $user['role']],
            'iat' => time(),                           // issued at
            'exp' => time() + Config::jwtExpiration(), // expires
        ];
        return JWT::encode($payload, Config::jwtSecret(), 'HS256');
    }
}
