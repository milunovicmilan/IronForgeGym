// Profile: the logged-in user's own account (GET/PATCH /auth/me) and membership history.
const ProfilePage = {
    me: null,

    init: function () {
        ProfilePage.load();
        $("#profileForm").off("submit").on("submit", function (event) {
            event.preventDefault();
            ProfilePage.save();
        });
        $("#profile-reset").off("click").on("click", function () { ProfilePage.fillForm(); });
        $("#profile-edit").off("click").on("click", function () {
            document.getElementById("profileForm").scrollIntoView({ behavior: "smooth" });
        });
        $("#profile-history-toggle").off("click").on("click", function () { $("#profile-history").slideToggle(200); });
    },

    load: function () {
        RestClient.get("auth/me", function (me) {
            ProfilePage.me = me;
            $("#profile-name").text(me.full_name);
            $("#profile-role").text(me.role === Constants.ADMIN_ROLE ? "Administrator" : "Member");
            $("#profile-since").text(Utils.formatDate(me.join_date));
            ProfilePage.fillForm();
        });
        RestClient.get("users/" + Auth.getUser().id + "/bookings", function (bookings) {
            $("#profile-bookings").text(bookings.length);
        });
        if (!Auth.isAdmin()) ProfilePage.loadMemberships();
    },

    fillForm: function () {
        $("#profileForm")[0].reset();
        $("#name").val(ProfilePage.me.full_name);
        $("#email").val(ProfilePage.me.email);
    },

    loadMemberships: function () {
        RestClient.get("user-memberships", function (memberships) {
            const active = Utils.activeMembership(memberships);
            const box = (label, value, color) => '<div class="col-lg-6"><div style="background: #151515; padding: 20px; border-radius: 5px; margin-bottom: 20px;">' +
                '<p style="color: #c4c4c4; font-size: 13px; margin-bottom: 5px;">' + label + '</p><h5 style="color: ' + (color || "#ffffff") + '; font-weight: 600; margin-bottom: 0;">' + Utils.escape(value) + "</h5></div></div>";
            $("#profile-membership").html(active
                ? box("Current Plan", active.membership_name.toUpperCase(), "#f36100") + box("Price", Utils.price(active.price)) +
                  box("Valid Until", Utils.formatDate(active.end_date)) + box("Status", "ACTIVE", "#4caf50")
                : box("Current Plan", "NONE", "#f36100") + box("Status", "NO ACTIVE PLAN", "#ff4444"));
            $("#profile-history").html(memberships.length === 0 ? '<p style="color: #c4c4c4;">No memberships yet.</p>' :
                '<table class="admin-table"><thead><tr><th>Plan</th><th>Start</th><th>End</th><th>Price</th></tr></thead><tbody>' +
                memberships.map(m => "<tr><td>" + Utils.escape(m.membership_name) + "</td><td>" + Utils.escape(Utils.formatDate(m.start_date)) +
                    "</td><td>" + Utils.escape(Utils.formatDate(m.end_date)) + "</td><td>" + Utils.escape(Utils.price(m.price)) + "</td></tr>").join("") +
                "</tbody></table>");
        });
    },

    save: function () {
        const form = Utils.formData("#profileForm");
        const changes = {};
        if (form.full_name !== ProfilePage.me.full_name) changes.full_name = form.full_name;
        if (form.email !== ProfilePage.me.email) changes.email = form.email;
        if (form.password || form.confirm_password) {
            if (form.password !== form.confirm_password) { toastr.error("New passwords do not match."); return; }
            if (!form.current_password) { toastr.error("Please enter your current password."); return; }
            changes.password = form.password;
            changes.current_password = form.current_password;
        }
        if (Object.keys(changes).length === 0) { toastr.info("Nothing to save."); return; }
        RestClient.patch("auth/me", changes, function (response) {
            Auth.saveToken(response.token); // the new token contains the new name and email
            toastr.success("Profile updated.");
            ProfilePage.load();
        }, function (message) {
            toastr.error(message); // e.g. "Your current password is not correct."
        });
    }
};
