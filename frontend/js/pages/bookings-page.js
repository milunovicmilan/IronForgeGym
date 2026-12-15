// "My Bookings": the user's own bookings (GET /bookings returns only theirs), filters and cancelling.
const BookingsPage = {
    bookings: [],
    status: "all",

    init: function () {
        BookingsPage.status = "all";
        BookingsPage.load();
        $("#bookingFilters").off("click").on("click", ".booking-filter", function () {
            BookingsPage.status = $(this).data("status");
            BookingsPage.render();
        });
        $("#bookingsList").off("click").on("click", ".btn-cancel", function () {
            BookingsPage.cancel($(this).data("id"), $(this).data("title"));
        });
    },

    load: function () {
        $("#bookingsList").html(Utils.placeholder("Loading your bookings..."));
        RestClient.get("bookings", function (bookings) {
            BookingsPage.bookings = bookings;
            BookingsPage.render();
        }, function (message) {
            $("#bookingsList").html(Utils.placeholder(message, "fa-exclamation-triangle"));
        });
    },

    // upcoming = booked and in the future, completed = booked and in the past, cancelled = cancelled.
    statusOf: function (b) {
        if (b.status === "cancelled") return "cancelled";
        return Utils.parseUtc(b.schedule_time) > new Date() ? "upcoming" : "completed";
    },

    render: function () {
        const counts = { all: BookingsPage.bookings.length, upcoming: 0, completed: 0, cancelled: 0 };
        BookingsPage.bookings.forEach(b => counts[BookingsPage.statusOf(b)]++);
        Object.keys(counts).forEach(k => $("#count-" + k).text(counts[k]));
        $("#bookingFilters .booking-filter").css({ background: "#252525", color: "#c4c4c4" })
            .filter('[data-status="' + BookingsPage.status + '"]').css({ background: "#f36100", color: "#ffffff" });

        const list = BookingsPage.bookings.filter(b => BookingsPage.status === "all" || BookingsPage.statusOf(b) === BookingsPage.status);
        $("#emptyState").toggle(list.length === 0);
        $("#bookingsList").toggle(list.length > 0);
        const badges = { upcoming: ["green", "Confirmed"], completed: ["grey", "Completed"], cancelled: ["red", "Cancelled"] };
        $("#bookingsList").html(list.map(function (b) {
            const state = BookingsPage.statusOf(b);
            const date = Utils.parseUtc(b.schedule_time);
            const action = state === "upcoming"
                ? '<button class="btn-cancel" data-id="' + b.booking_id + '" data-title="' + Utils.escape(b.class_title) + '" style="width: 100%; background: transparent; color: #ff4444; padding: 10px; border: 1px solid #ff4444; border-radius: 5px; cursor: pointer; font-weight: 600;">CANCEL</button>'
                : '<a href="#/classes" style="display: block; text-align: center; width: 100%; background: #363636; color: #ffffff; padding: 10px; border-radius: 5px; font-weight: 600;">BOOK AGAIN</a>';
            return '<div class="col-lg-12 booking-item">' +
                '<div style="background: #0a0a0a; padding: 25px; border-radius: 8px; border: 1px solid #363636; border-left: 4px solid ' + (state === "cancelled" ? "#ff4444" : "#f36100") + '; margin-bottom: 20px;">' +
                    '<div class="row align-items-center">' +
                        '<div class="col-lg-2 col-md-3"><div style="text-align: center; padding: 15px; background: #151515; border-radius: 5px;">' +
                            '<div style="color: #f36100; font-size: 32px; font-weight: 700; line-height: 1;">' + date.getDate() + "</div>" +
                            '<div style="color: #c4c4c4; font-size: 14px; margin-top: 5px;">' + date.toLocaleDateString("en-GB", { month: "short", year: "numeric" }).toUpperCase() + "</div>" +
                            '<div style="color: #ffffff; font-size: 16px; font-weight: 600; margin-top: 5px;">' + date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + "</div>" +
                        "</div></div>" +
                        '<div class="col-lg-6 col-md-5">' +
                            '<span class="if-badge orange" style="margin-bottom: 10px;">' + Utils.escape(b.category_name || "Class") + "</span>" +
                            '<h4 style="color: #ffffff; font-weight: 600; margin-bottom: 8px;">' + Utils.escape(b.class_title) + "</h4>" +
                            '<p style="color: #c4c4c4; font-size: 14px; margin-bottom: 0;"><i class="fa fa-user" style="color: #f36100; margin-right: 5px;"></i> Trainer: ' + Utils.escape(b.trainer_name || "-") + "</p>" +
                        "</div>" +
                        '<div class="col-lg-2 col-md-2"><span class="if-badge ' + badges[state][0] + '">' + badges[state][1] + "</span></div>" +
                        '<div class="col-lg-2 col-md-2">' + action + "</div>" +
                    "</div>" +
                "</div>" +
            "</div>";
        }).join(""));
    },

    cancel: function (id, title) {
        Utils.confirm("Cancel your booking for " + title + "?", function () {
            RestClient.post("bookings/" + id + "/cancel", null, function () {
                toastr.success("Booking cancelled.");
                BookingsPage.load(); // load again after every change
            });
        });
    }
};
