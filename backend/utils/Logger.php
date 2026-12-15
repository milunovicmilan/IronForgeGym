<?php
// Logger::info() writes to logs/info.log, Logger::error() to logs/error.log.
// Never log passwords or tokens: a line says who did what (user id, URL, status) and nothing more.
class Logger {
    public static function info(string $message): void {
        self::write('info.log', 'INFO', $message);
    }

    public static function error(string $message): void {
        self::write('error.log', 'ERROR', $message);
    }

    private static function write(string $file, string $level, string $message): void {
        $directory = __DIR__ . '/../logs';
        if (!is_dir($directory) && !@mkdir($directory, 0770, true) && !is_dir($directory)) {
            error_log($message);
            return;
        }
        // Local time (Sarajevo), so log entries match the clock during the defense.
        $time = (new DateTimeImmutable('now', new DateTimeZone('Europe/Sarajevo')))->format('Y-m-d H:i:s');
        $line = '[' . $time . "] $level " . str_replace(["\r", "\n"], ' ', $message) . PHP_EOL;
        if (@file_put_contents($directory . '/' . $file, $line, FILE_APPEND | LOCK_EX) === false) { error_log($message); }
    }
}
