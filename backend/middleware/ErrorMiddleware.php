<?php
// Error handling: every exception becomes a JSON answer {"status": ..., "error": "..."}.
// 401, 403 and 500 are written to logs/error.log. The client never sees a stack trace, SQL or a file path.
class ErrorMiddleware {
    public function handle(Throwable $e): void {
        $status = $e instanceof HttpException ? $e->getStatus() : 500;
        $message = $e instanceof HttpException ? $e->getMessage() : 'Something went wrong on the server. Please try again later.';
        $request = Flight::request();
        $user = Flight::get('user');
        $context = sprintf('%s %s %d user=%s role=%s', $request->method, parse_url($request->url, PHP_URL_PATH) ?: '/',
            $status, $user['id'] ?? 'guest', $user['role'] ?? '-');
        if ($status === 401 || $status === 403) {
            Logger::error("$context {$e->getMessage()}");
        } elseif ($status >= 500 && !$e instanceof HttpException) {
            // Only the log gets the details: class, message, file name and line.
            Logger::error(sprintf('%s %s: %s (%s:%d)', $context, get_class($e), $e->getMessage(), basename($e->getFile()), $e->getLine()));
        }
        Flight::response()->clearBody()->status($status)->header('Content-Type', 'application/json; charset=utf-8')
            ->write(json_encode(['status' => $status, 'error' => $message], JSON_INVALID_UTF8_SUBSTITUTE))->send();
    }

    public function notFound(): void {
        Flight::json(['status' => 404, 'error' => 'Endpoint not found.'], 404);
    }
}
