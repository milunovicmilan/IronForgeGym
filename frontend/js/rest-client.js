// The ONLY place in the frontend that calls $.ajax: base URL, JSON, the token header and the
// reaction to error status codes are written once. Page scripts only say what they want, e.g.
// RestClient.post("bookings", { class_id: 3 }, onSuccess, onError).
const RestClient = {
    request: function (method, url, data, onSuccess, onError) {
        $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",               // the body is JSON ...
            dataType: "json",                              // ... and so is the answer
            data: data ? JSON.stringify(data) : undefined, // without stringify the backend gets a=1&b=2
            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
            },
            success: function (response) {
                if (onSuccess) onSuccess(response);
            },
            error: function (xhr) {
                RestClient.handleError(xhr, url, onError);
            }
        });
    },

    handleError: function (xhr, url, onError) {
        const message = (xhr.responseJSON && xhr.responseJSON.error) ? xhr.responseJSON.error
            : xhr.status === 0 ? "Cannot reach the server. Is the backend running?"
            : "Something went wrong (" + xhr.status + ").";

        // 401: the token is missing, invalid or expired -> log out and open the login page.
        // The login form itself is the exception: there 401 just means "wrong email or password".
        if (xhr.status === 401 && url !== "auth/login") {
            Auth.clear();
            toastr.warning(message === "Missing authentication token." ? "Please log in first." : message);
            window.location.hash = "#/login";
            return;
        }
        // 403: logged in, but not allowed. Hiding a button is not security; the backend is the guard.
        if (xhr.status === 403) {
            toastr.error("You do not have permission to do this.");
            return;
        }
        if (onError) onError(message, xhr.status);
        else toastr.error(message);
    },

    get: function (url, onSuccess, onError) { RestClient.request("GET", url, null, onSuccess, onError); },
    post: function (url, data, onSuccess, onError) { RestClient.request("POST", url, data, onSuccess, onError); },
    put: function (url, data, onSuccess, onError) { RestClient.request("PUT", url, data, onSuccess, onError); },
    patch: function (url, data, onSuccess, onError) { RestClient.request("PATCH", url, data, onSuccess, onError); },
    delete: function (url, onSuccess, onError) { RestClient.request("DELETE", url, null, onSuccess, onError); }
};
