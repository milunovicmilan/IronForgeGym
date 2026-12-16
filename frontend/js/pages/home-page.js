// Home view: the classes and the pricing plans come from the API (public catalog, no token needed).
const HomePage = {
    init: function () {
        HomePage.loadClasses();
        HomePage.loadPlans();
        // The buttons are created later by renderPlans(), so the click is caught on the container.
        $("#home-plans").off("click").on("click", ".plan-enroll", function (event) {
            event.preventDefault();
            HomePage.enroll($(this).data("id"), $(this).data("name"));
        });
    },

    loadClasses: function () {
        $("#home-classes").html(Utils.placeholder("Loading classes..."));
        RestClient.get("classes", function (classes) {
            HomePage.renderClasses(classes);
        }, function (message) {
            $("#home-classes").html(Utils.placeholder(message, "fa-exclamation-triangle"));
        });
    },

    renderClasses: function (classes) {
        const upcoming = classes.filter(c => Utils.parseUtc(c.schedule_time) > new Date()).slice(0, 5);
        if (upcoming.length === 0) {
            $("#home-classes").html(Utils.placeholder("New classes are coming soon.", "fa-calendar"));
            return;
        }
        // Same layout as before: three cards in the first row, two wide cards in the second.
        const html = upcoming.map(function (c, index) {
            const wide = upcoming.length === 5 && index >= 3;
            return '<div class="' + (wide ? "col-lg-6" : "col-lg-4") + ' col-md-6">' +
                '<div class="class-item">' +
                    '<div class="ci-pic"><img src="' + Utils.escape(Utils.imageUrl(c.image)) + '" alt="' + Utils.escape(c.title) + '" style="object-fit: cover;"></div>' +
                    '<div class="ci-text">' +
                        '<span>' + Utils.escape(c.category_name || "Class") + '</span>' +
                        (wide ? "<h4>" : "<h5>") + Utils.escape(c.title) + (wide ? "</h4>" : "</h5>") +
                        '<a href="#/classes"><i class="fa fa-angle-right"></i></a>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join("");
        $("#home-classes").html(html);
    },

    loadPlans: function () {
        $("#home-plans").html(Utils.placeholder("Loading plans..."));
        RestClient.get("memberships", function (plans) {
            HomePage.renderPlans(plans);
        }, function (message) {
            $("#home-plans").html(Utils.placeholder(message, "fa-exclamation-triangle"));
        });
    },

    renderPlans: function (plans) {
        if (plans.length === 0) {
            $("#home-plans").html(Utils.placeholder("No plans available yet.", "fa-id-card"));
            return;
        }
        const html = plans.map(function (plan) {
            // Each line of the description is one feature in the list.
            const features = (plan.description || "").split("\n").filter(line => line.trim() !== "")
                .map(line => "<li>" + Utils.escape(line) + "</li>").join("");
            const period = Number(plan.duration_months) === 1 ? "PER MONTH" : "FOR " + Number(plan.duration_months) + " MONTHS";
            return '<div class="col-lg-4 col-md-8">' +
                '<div class="ps-item">' +
                    "<h3>" + Utils.escape(plan.name.toUpperCase()) + "</h3>" +
                    '<div class="pi-price"><h2>' + Utils.escape(Utils.price(plan.price)) + "</h2><span>" + period + "</span></div>" +
                    "<ul>" + features + "</ul>" +
                    '<a href="#/register" class="primary-btn pricing-btn plan-enroll" data-id="' + plan.membership_id + '" data-name="' + Utils.escape(plan.name) + '">Enroll Now</a>' +
                "</div>" +
            "</div>";
        }).join("");
        $("#home-plans").html(html);
        if (Auth.isAdmin()) $("#home-plans .plan-enroll").text("Manage Plans");
    },

    // Guest -> register with this plan; user -> buy the plan for themselves; admin -> admin panel.
    enroll: function (membershipId, name) {
        if (!Auth.isLoggedIn()) {
            sessionStorage.setItem("ironforge_plan", membershipId);
            window.location.hash = "#/register";
            return;
        }
        if (Auth.isAdmin()) {
            window.location.hash = "#/admin";
            return;
        }
        Utils.confirm("Do you want to choose the " + name + " plan?", function () {
            RestClient.post("user-memberships", { membership_id: membershipId }, function (membership) {
                toastr.success("Your " + name + " plan starts on " + Utils.formatDate(membership.start_date) + ".");
                window.location.hash = "#/dashboard";
            });
        });
    }
};
