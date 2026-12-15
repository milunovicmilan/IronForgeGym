// Application constants. The backend folder lives next to the frontend folder, so the API URL is
// computed from the address of the page: it works in XAMPP (localhost/ironforgegym/frontend/),
// with "php -S localhost:8000 server.php" and after deployment, without editing.
const Constants = {
    API_BASE_URL: window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/"),
    ADMIN_ROLE: "admin",
    USER_ROLE: "user",
    TOKEN_KEY: "ironforge_token"
};
