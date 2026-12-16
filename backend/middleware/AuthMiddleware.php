<?php
use Firebase\JWT\ExpiredException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

// Authentication: runs before every protected route. No valid token -> 401, and the route never runs.
class AuthMiddleware {
    public function before($params) {
        $token = $this->readToken(); // "Authorization: Bearer <token>"
        if (!$token) {
            throw new UnauthorizedException('Missing authentication token.');
        }
        try {
            $decoded = JWT::decode($token, new Key(Config::jwtSecret(), 'HS256'));
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Invalid authentication token.');
        }
        if (!isset($decoded->user->id, $decoded->user->role)) {
            throw new UnauthorizedException('Invalid authentication token.');
        }
        // Every route and service can now trust Flight::get('user')['id'] and ['role'].
        Flight::set('user', (array)$decoded->user);
    }

    private function readToken(): ?string {
        // Apache sometimes moves the header to REDIRECT_HTTP_AUTHORIZATION (see backend/.htaccess).
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if ($header === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strcasecmp($name, 'Authorization') === 0) { $header = $value; }
            }
        }
        return preg_match('/^Bearer\s+(\S+)$/i', trim($header), $match) ? $match[1] : null;
    }
}
