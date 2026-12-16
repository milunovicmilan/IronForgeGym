// Keeps the JWT in localStorage and reads the user from its payload.
// Reading is not verifying: the backend checks the signature on every request (AuthMiddleware).
// The frontend uses the role only to decide what to SHOW.
const Auth = {
    saveToken: function (token) {
        localStorage.setItem(Constants.TOKEN_KEY, token);
    },

    getToken: function () {
        return localStorage.getItem(Constants.TOKEN_KEY);
    },

    clear: function () {
        localStorage.removeItem(Constants.TOKEN_KEY);
    },

    // The payload is the middle part of header.payload.signature, Base64Url encoded.
    getUser: function () {
        const token = Auth.getToken();
        if (!token) return null;
        try {
            const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), c => c.charCodeAt(0))));
            if (payload.exp * 1000 < Date.now()) { Auth.clear(); return null; } // expired
            return payload.user;
        } catch (e) {
            Auth.clear(); // not a JWT
            return null;
        }
    },

    isLoggedIn: function () {
        return Auth.getUser() !== null;
    },

    isAdmin: function () {
        const user = Auth.getUser();
        return user !== null && user.role === Constants.ADMIN_ROLE;
    },

    // Where "My Account" / "Admin" leads after login.
    homeRoute: function () {
        return Auth.isAdmin() ? "/admin" : "/dashboard";
    },

    logout: function () {
        Auth.clear();
        toastr.info("You have been logged out.");
        window.location.hash = "#/login";
    }
};
