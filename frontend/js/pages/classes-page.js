// Classes view: classes and the category filter come from the API (public). A logged-in user can book.
const ClassesPage = {
    classes: [],
    filter: "all",

    init: function () {
        ClassesPage.filter = "all";
        ClassesPage.loadCategories();
        ClassesPage.load();
        $("#classFilters").off("click").on("click", ".class-filter", function () {
            ClassesPage.filter = String($(this).data("id"));
            $("#classFilters .class-filter").removeClass("active");
            $(this).addClass("active");
            ClassesPage.render(); // filtering loaded data sends no request
        });
        $("#classesGrid").off("click").on("click", ".btn-book", function (event) {
            event.preventDefault();
            ClassesPage.book($(this).data("id"), $(this).data("title"));
        });
    },

    loadCategories: function () {
        RestClient.get("categories", function (categories) {
            const buttons = ['<button class="class-filter active" data-id="all">All</button>'].concat(
                categories.map(c => '<button class="class-filter" data-id="' + c.category_id + '">' + Utils.escape(c.name) + "</button>"));
            $("#classFilters").html(buttons.join(""));
        });
    },

    load: function () {
        $("#classesGrid").html(Utils.placeholder("Loading classes..."));
        RestClient.get("classes", function (classes) {
            ClassesPage.classes = classes;
            ClassesPage.render();
        }, function (message) {
            $("#classesGrid").html(Utils.placeholder(message, "fa-exclamation-triangle"));
        });
    },

    render: function () {
        const now = new Date();
        const list = ClassesPage.classes.filter(c =>
            Utils.parseUtc(c.schedule_time) > now &&
            (ClassesPage.filter === "all" || String(c.category_id) === ClassesPage.filter));
        if (list.length === 0) {
            $("#classesGrid").html(Utils.placeholder("No upcoming classes in this category.", "fa-calendar"));
            return;
        }
        const html = list.map(function (c) {
            const free = Number(c.available_spots);
            let action;
            if (Auth.isAdmin()) {
                action = '<a href="#/admin" style="color: #f36100; font-weight: 600;">MANAGE <i class="fa fa-angle-right"></i></a>';
            } else if (free <= 0) {
                action = '<span style="color: #ff4444; font-weight: 600;">FULL</span>';
            } else {
                action = '<a href="#/login" class="btn-book" data-id="' + c.class_id + '" data-title="' + Utils.escape(c.title) + '" style="color: #f36100; font-weight: 600;">BOOK <i class="fa fa-angle-right"></i></a>';
            }
            return '<div class="col-lg-4 col-md-6 class-item">' +
                '<div style="background: #0a0a0a; border: 1px solid #363636; border-radius: 8px; overflow: hidden; margin-bottom: 30px;">' +
                    '<div class="ci-pic"><img src="' + Utils.escape(Utils.imageUrl(c.image)) + '" alt="' + Utils.escape(c.title) + '" style="width: 100%; height: 250px; object-fit: cover;"></div>' +
                    '<div style="padding: 25px;">' +
                        '<span style="color: #f36100; font-size: 12px; font-weight: 700; text-transform: uppercase;">' + Utils.escape(c.category_name || "Class") + "</span>" +
                        '<h5 style="color: #ffffff; font-size: 22px; font-weight: 600; margin: 10px 0;">' + Utils.escape(c.title) + "</h5>" +
                        '<p style="color: #c4c4c4; font-size: 14px; margin-bottom: 8px;">' + Utils.escape(c.description || "") + "</p>" +
                        '<p style="color: #c4c4c4; font-size: 13px; margin-bottom: 15px;"><i class="fa fa-user" style="color: #f36100; margin-right: 5px;"></i> ' + Utils.escape(c.trainer_name || "Trainer to be announced") + "</p>" +
                        '<div style="display: flex; justify-content: space-between; align-items: center; padding-top: 15px; border-top: 1px solid #363636;">' +
                            '<span style="color: #c4c4c4; font-size: 13px;"><i class="fa fa-clock-o" style="color: #f36100; margin-right: 5px;"></i> ' + Utils.escape(Utils.formatDateTime(c.schedule_time)) + "</span>" +
                            '<span style="color: #c4c4c4; font-size: 13px;"><i class="fa fa-users" style="color: #f36100; margin-right: 5px;"></i> ' + Math.max(free, 0) + "/" + Number(c.capacity) + " free</span>" +
                            action +
                        "</div>" +
                    "</div>" +
                "</div>" +
            "</div>";
        }).join("");
        $("#classesGrid").html(html);
    },

    // Guest -> login page. User -> POST /bookings (user_id is taken from the token by the backend).
    book: function (classId, title) {
        if (!Auth.isLoggedIn()) {
            toastr.info("Please log in to book a class.");
            window.location.hash = "#/login";
            return;
        }
        Utils.confirm("Book " + title + "?", function () {
            RestClient.post("bookings", { class_id: classId }, function () {
                toastr.success(title + " booked. See you there!");
                ClassesPage.load(); // load again: the free spots changed
            }, function (message) {
                toastr.error(message); // e.g. "This user already booked the class."
            });
        });
    }
};
