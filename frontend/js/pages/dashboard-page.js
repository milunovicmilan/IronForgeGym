// "My Account" dashboard of a regular user: everything is personal data from the API.
const DashboardPage = {
    init: function () {
        const user = Auth.getUser();
        $("#dash-welcome").text("Welcome back, " + user.full_name + "! 💪");
        DashboardPage.loadAccount(user);
        DashboardPage.loadBookings();
        DashboardPage.loadMembership();
        WeatherWidget.load("#dash-weather");
    },

    loadAccount: function () {
        RestClient.get("auth/me", function (me) {
            const days = Math.max(0, Math.floor((new Date() - Utils.parseDate(me.join_date)) / 86400000));
            $("#dash-member-days").text(days);
        });
    },

    loadBookings: function () {
        $("#dash-upcoming").html('<p style="color: #c4c4c4;"><i class="fa fa-spinner fa-spin"></i> Loading...</p>');
        // The backend returns only the bookings of the logged-in user (user id from the token).
        RestClient.get("bookings", function (bookings) {
            const now = new Date();
            const upcoming = bookings.filter(b => b.status === "booked" && Utils.parseUtc(b.schedule_time) > now)
                .sort((a, b) => Utils.parseUtc(a.schedule_time) - Utils.parseUtc(b.schedule_time));
            $("#dash-upcoming-count").text(upcoming.length);
            $("#dash-total-bookings").text(bookings.length);
            if (upcoming.length === 0) {
                $("#dash-upcoming").html('<p style="color: #c4c4c4;">You have no upcoming classes. Time to book one!</p>');
                return;
            }
            $("#dash-upcoming").html(upcoming.slice(0, 3).map(b =>
                '<div style="background: #151515; padding: 15px; border-radius: 5px; margin-bottom: 15px; border-left: 4px solid #f36100;">' +
                    '<div style="display: flex; justify-content: space-between; align-items: center;"><div>' +
                        '<h6 style="color: #ffffff; font-weight: 600; margin-bottom: 5px;">' + Utils.escape(b.class_title) + "</h6>" +
                        '<p style="color: #c4c4c4; font-size: 13px; margin-bottom: 0;"><i class="fa fa-clock-o" style="color: #f36100; margin-right: 5px;"></i>' +
                            Utils.escape(Utils.formatDateTime(b.schedule_time)) + " &middot; " + Utils.escape(b.trainer_name || "") + "</p>" +
                    '</div><a href="#/bookings" class="nav-link" style="color: #f36100; font-weight: 600;">View</a></div>' +
                "</div>").join(""));
        });
    },

    loadMembership: function () {
        RestClient.get("user-memberships", function (memberships) {
            const active = Utils.activeMembership(memberships);
            if (!active) {
                $("#dash-days-left").text(0);
                $("#dash-membership").html('<p style="color: #c4c4c4; margin: 0;">You have no active membership. Choose a plan to start training.</p>');
                return;
            }
            const daysLeft = Math.max(0, Math.ceil((Utils.parseDate(active.end_date) - Utils.parseDate(Utils.todayIso())) / 86400000));
            $("#dash-days-left").text(daysLeft);
            $("#dash-membership").html(
                '<div class="if-row"><span>Plan:</span><strong>' + Utils.escape(active.membership_name.toUpperCase()) + "</strong></div>" +
                '<div class="if-row"><span>Status:</span><strong style="color: #4caf50;">Active</strong></div>' +
                '<div class="if-row"><span>Valid Until:</span><strong>' + Utils.escape(Utils.formatDate(active.end_date)) + "</strong></div>" +
                '<div class="if-row" style="margin-bottom: 0;"><span>Price:</span><strong>' + Utils.escape(Utils.price(active.price)) + "</strong></div>");
        });
    }
};
