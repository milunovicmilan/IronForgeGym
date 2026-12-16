<?php
// Request logging: one line per request in logs/info.log, e.g.
// [2026-12-01 14:05:12] INFO GET /classes 200 user=2 role=user 35ms
class RequestLogMiddleware {
    public function before(): void {
        $start = microtime(true);
        // The status code is only known at the very end of the request.
        register_shutdown_function(function () use ($start) {
            $request = Flight::request();
            $user = Flight::get('user');
            $status = http_response_code() ?: 200;
            $path = parse_url($request->url, PHP_URL_PATH) ?: '/';
            $ms = (int)round((microtime(true) - $start) * 1000);
            Logger::info(sprintf('%s %s %d user=%s role=%s %dms', $request->method, $path, $status,
                $user['id'] ?? 'guest', $user['role'] ?? '-', $ms));
        });
    }
}
