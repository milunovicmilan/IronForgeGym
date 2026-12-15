// Login view: the first Ajax call of the application.
const LoginPage = {
    init: function () {
        $("#loginForm").off("submit").on("submit", function (event) {
            event.preventDefault(); // no page reload, otherwise the password lands in the URL
            const button = $("#loginButton").prop("disabled", true);
            RestClient.post("auth/login", Utils.formData("#loginForm"), function (response) {
                Auth.saveToken(response.token);
                toastr.success("Welcome back, " + response.user.full_name + "!");
                window.location.hash = "#" + Auth.homeRoute(); // admin -> #/admin, user -> #/dashboard
            }, function (message) {
                button.prop("disabled", false);
                toastr.error(message); // "Invalid email or password."
            });
        });
    }
};
