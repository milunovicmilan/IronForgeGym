// Register view: creates the account (always role "user"), logs in right away and,
// if a plan was chosen, buys that plan for the new user.
const RegisterPage = {
    init: function () {
        RegisterPage.loadPlans();
        $("#registerForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            RegisterPage.save();
        });
    },

    loadPlans: function () {
        RestClient.get("memberships", function (plans) {
            const chosen = sessionStorage.getItem("ironforge_plan"); // from "Enroll Now" on the home page
            const options = plans.map(p => '<option value="' + p.membership_id + '"' + (String(p.membership_id) === chosen ? " selected" : "") + ">" +
                Utils.escape(p.name) + " - " + Utils.escape(Utils.price(p.price)) + (Number(p.duration_months) === 1 ? "/month" : " / " + Number(p.duration_months) + " months") + "</option>");
            $("#membership").html('<option value="">Choose later</option>' + options.join(""));
        });
    },

    save: function () {
        const form = Utils.formData("#registerForm");
        if (form.password !== form.confirmPassword) {
            toastr.error("Passwords do not match.");
            return;
        }
        const button = $("#registerForm button[type=submit]").prop("disabled", true);
        const account = { full_name: form.full_name, email: form.email, password: form.password };
        RestClient.post("auth/register", account, function (response) {
            Auth.saveToken(response.token); // the new user is logged in right away
            sessionStorage.removeItem("ironforge_plan");
            toastr.success("Welcome to IronForge, " + response.user.full_name + "!");
            if (form.membership_id) {
                RestClient.post("user-memberships", { membership_id: Number(form.membership_id) }, function () {
                    toastr.success("Your membership plan is active.");
                    window.location.hash = "#/dashboard";
                }, function (message) {
                    toastr.error(message);
                    window.location.hash = "#/dashboard";
                });
            } else {
                window.location.hash = "#/dashboard";
            }
        }, function (message) {
            button.prop("disabled", false);
            toastr.error(message); // e.g. "An account with this email already exists."
        });
    }
};
