// Admin panel: an overview and full CRUD for all 7 entities through the REST API.
// Every entity is described once in ENTITIES (columns of the table + fields of the form);
// the same functions load, render, save and delete all of them.
const AdminPage = {
    tab: "overview",
    rows: [],          // rows of the open entity
    editing: null,     // the row being edited, or null when adding
    lookups: {},       // data for the <select> fields: users, categories, trainers, classes, memberships

    ENTITIES: {
        users: {
            title: "Users", endpoint: "users", id: "user_id", singular: "user",
            columns: [
                { label: "ID", value: r => r.user_id },
                { label: "Name", value: r => r.full_name },
                { label: "Email", value: r => r.email },
                { label: "Role", html: r => '<span class="if-badge ' + (r.role === "admin" ? "orange" : "grey") + '">' + Utils.escape(r.role) + "</span>" },
                { label: "Joined", value: r => Utils.formatDate(r.join_date) }
            ],
            fields: [
                { name: "full_name", label: "Full name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "password", label: "Password", type: "password", required: "create", help: "When editing, leave empty to keep the current password." },
                { name: "role", label: "Role", type: "select", required: true, default: () => "user", options: () => [["user", "User"], ["admin", "Admin"]] },
                { name: "join_date", label: "Join date", type: "date" }
            ]
        },
        categories: {
            title: "Categories", endpoint: "categories", id: "category_id", singular: "category",
            columns: [
                { label: "ID", value: r => r.category_id },
                { label: "Name", value: r => r.name },
                { label: "Description", value: r => r.description }
            ],
            fields: [
                { name: "name", label: "Name", type: "text", required: true },
                { name: "description", label: "Description", type: "textarea", wide: true }
            ]
        },
        trainers: {
            title: "Trainers", endpoint: "trainers", id: "trainer_id", singular: "trainer",
            columns: [
                { label: "Photo", html: r => '<img src="' + Utils.escape(Utils.imageUrl(r.image, "hero-3.jpg")) + '" alt="">' },
                { label: "Name", value: r => r.full_name },
                { label: "Specialization", value: r => r.specialization },
                { label: "Email", value: r => r.email },
                { label: "Phone", value: r => r.phone },
                { label: "Years", value: r => r.experience_years }
            ],
            fields: [
                { name: "full_name", label: "Full name", type: "text", required: true },
                { name: "specialization", label: "Specialization", type: "text" },
                { name: "email", label: "Email", type: "email" },
                { name: "phone", label: "Phone", type: "text" },
                { name: "experience_years", label: "Years of experience", type: "number", min: 0 },
                { name: "image", label: "Photo", type: "text", help: "File name from frontend/assets (e.g. MikeJohnson.jpg) or an https:// URL." }
            ]
        },
        classes: {
            title: "Classes", endpoint: "classes", id: "class_id", singular: "class",
            lookups: ["categories", "trainers"],
            columns: [
                { label: "Image", html: r => '<img src="' + Utils.escape(Utils.imageUrl(r.image)) + '" alt="">' },
                { label: "Title", value: r => r.title },
                { label: "Category", value: r => r.category_name },
                { label: "Trainer", value: r => r.trainer_name },
                { label: "Starts", value: r => Utils.formatDateTime(r.schedule_time) },
                { label: "Booked", value: r => r.booked_count + " / " + r.capacity }
            ],
            actions: [{ label: "Members", className: "orange", handler: r => AdminPage.showMembers(r) }],
            fields: [
                { name: "title", label: "Title", type: "text", required: true },
                { name: "category_id", label: "Category", type: "select", required: true, options: () => AdminPage.options("categories", "category_id", c => c.name) },
                { name: "trainer_id", label: "Trainer", type: "select", required: true, options: () => AdminPage.options("trainers", "trainer_id", t => t.full_name) },
                { name: "schedule_time", label: "Starts at (your local time)", type: "datetime-local", required: true },
                { name: "capacity", label: "Capacity", type: "number", required: true, min: 1 },
                { name: "image", label: "Image", type: "text", help: "File name from frontend/assets (e.g. weightlifters.jpg) or an https:// URL." },
                { name: "description", label: "Description", type: "textarea", wide: true }
            ]
        },
        memberships: {
            title: "Membership Plans", endpoint: "memberships", id: "membership_id", singular: "plan",
            columns: [
                { label: "ID", value: r => r.membership_id },
                { label: "Name", value: r => r.name },
                { label: "Price", value: r => Utils.price(r.price) },
                { label: "Months", value: r => r.duration_months },
                { label: "Features", value: r => (r.description || "").split("\n").join(", ") }
            ],
            fields: [
                { name: "name", label: "Name", type: "text", required: true },
                { name: "price", label: "Price (KM)", type: "number", required: true, min: 0.01, step: "0.01" },
                { name: "duration_months", label: "Duration (months)", type: "number", required: true, min: 1 },
                { name: "description", label: "Features (one per line)", type: "textarea", wide: true }
            ]
        },
        bookings: {
            title: "Bookings", endpoint: "bookings", id: "booking_id", singular: "booking",
            lookups: ["users", "classes"],
            columns: [
                { label: "ID", value: r => r.booking_id },
                { label: "Member", value: r => r.user_name },
                { label: "Class", value: r => r.class_title },
                { label: "Starts", value: r => Utils.formatDateTime(r.schedule_time) },
                { label: "Status", html: r => '<span class="if-badge ' + (r.status === "booked" ? "green" : "red") + '">' + Utils.escape(r.status) + "</span>" },
                { label: "Booked on", value: r => Utils.formatDateTime(r.booking_date) }
            ],
            fields: [
                // A booking cannot be moved (backend rule): user and class only when adding.
                { name: "user_id", label: "Member", type: "select", required: true, mode: "create", options: () => AdminPage.options("users", "user_id", u => u.full_name + " (" + u.email + ")") },
                { name: "class_id", label: "Class", type: "select", required: true, mode: "create",
                  options: () => AdminPage.options("classes", "class_id", c => c.title + " - " + Utils.formatDateTime(c.schedule_time), c => Utils.parseUtc(c.schedule_time) > new Date()) },
                { name: "status", label: "Status", type: "select", required: true, default: () => "booked", options: () => [["booked", "Booked"], ["cancelled", "Cancelled"]] }
            ]
        },
        userMemberships: {
            title: "User Memberships", endpoint: "user-memberships", id: "user_membership_id", singular: "user membership",
            lookups: ["users", "memberships"],
            columns: [
                { label: "ID", value: r => r.user_membership_id },
                { label: "Member", value: r => r.user_name },
                { label: "Plan", value: r => r.membership_name },
                { label: "Start", value: r => Utils.formatDate(r.start_date) },
                { label: "End", value: r => Utils.formatDate(r.end_date) },
                { label: "Status", html: r => { const t = Utils.todayIso(); const s = r.end_date < t ? ["grey", "expired"] : r.start_date > t ? ["orange", "upcoming"] : ["green", "active"]; return '<span class="if-badge ' + s[0] + '">' + s[1] + "</span>"; } }
            ],
            fields: [
                { name: "user_id", label: "Member", type: "select", required: true, mode: "create", options: () => AdminPage.options("users", "user_id", u => u.full_name + " (" + u.email + ")") },
                { name: "membership_id", label: "Plan", type: "select", required: true, options: () => AdminPage.options("memberships", "membership_id", m => m.name + " - " + Utils.price(m.price)) },
                { name: "start_date", label: "Start date", type: "date", required: true, default: () => Utils.todayIso() },
                { name: "end_date", label: "End date", type: "date", help: "Leave empty when adding: it is calculated from the plan." }
            ]
        }
    },

    init: function () {
        $("#admin-welcome").text("Admin Panel - " + Auth.getUser().full_name);
        $("#admin-tabs").off("click").on("click", ".admin-tab", function () {
            AdminPage.openTab($(this).data("tab"));
        });
        $("#admin-add").off("click").on("click", function () { AdminPage.openForm(null); });
        $("#admin-search").off("input").on("input", function () { AdminPage.render(); });
        // Buttons in the table are created by render(): delegated events on the table.
        $("#admin-table").off("click")
            .on("click", ".btn-edit", function () { AdminPage.openForm(AdminPage.findRow($(this).data("id"))); })
            .on("click", ".btn-delete", function () { AdminPage.remove(AdminPage.findRow($(this).data("id"))); })
            .on("click", ".btn-action", function () {
                AdminPage.entity().actions[$(this).data("action")].handler(AdminPage.findRow($(this).data("id")));
            });
        $("#admin-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminPage.save();
        });
        AdminPage.openTab("overview");
    },

    entity: function () { return AdminPage.ENTITIES[AdminPage.tab]; },

    findRow: function (id) {
        const key = AdminPage.entity().id;
        return AdminPage.rows.find(r => String(r[key]) === String(id));
    },

    openTab: function (tab) {
        AdminPage.tab = tab;
        $("#admin-tabs .admin-tab").removeClass("active").filter('[data-tab="' + tab + '"]').addClass("active");
        $("#admin-overview").toggle(tab === "overview");
        $("#admin-entity").toggle(tab !== "overview");
        if (tab === "overview") {
            AdminPage.loadOverview();
            return;
        }
        $("#admin-entity-title").html('<i class="fa fa-database"></i> ' + Utils.escape(AdminPage.entity().title));
        $("#admin-search").val("");
        AdminPage.load();
    },

    // ---------- Overview ----------
    loadOverview: function () {
        RestClient.get("users", rows => $("#stat-users").text(rows.filter(u => u.role === "user").length));
        RestClient.get("trainers", rows => $("#stat-trainers").text(rows.length));
        RestClient.get("bookings", rows => $("#stat-bookings").text(rows.filter(b => b.status === "booked" && Utils.parseUtc(b.schedule_time) > new Date()).length));
        RestClient.get("user-memberships", rows => $("#stat-memberships").text(rows.filter(m => m.start_date <= Utils.todayIso() && m.end_date >= Utils.todayIso()).length));
        RestClient.get("classes", function (rows) {
            const upcoming = rows.filter(c => Utils.parseUtc(c.schedule_time) > new Date());
            $("#stat-classes").text(upcoming.length);
            $("#admin-upcoming").html(upcoming.length === 0 ? "<tr><td>No upcoming classes.</td></tr>" :
                "<thead><tr><th>Class</th><th>Trainer</th><th>Starts</th><th>Booked</th></tr></thead><tbody>" +
                upcoming.slice(0, 6).map(c => "<tr><td>" + Utils.escape(c.title) + "</td><td>" + Utils.escape(c.trainer_name || "-") + "</td><td>" +
                    Utils.escape(Utils.formatDateTime(c.schedule_time)) + "</td><td>" + Number(c.booked_count) + " / " + Number(c.capacity) + "</td></tr>").join("") + "</tbody>");
        });
        WeatherWidget.load("#admin-weather");
    },

    // ---------- One entity: load, render ----------
    load: function () {
        const tab = AdminPage.tab;
        $("#admin-table").html('<tr><td><i class="fa fa-spinner fa-spin"></i> Loading...</td></tr>');
        RestClient.get(AdminPage.entity().endpoint, function (rows) {
            if (AdminPage.tab !== tab) return; // another tab was opened in the meantime
            AdminPage.rows = rows;
            AdminPage.render();
        }, function (message) {
            $("#admin-table").html("<tr><td>" + Utils.escape(message) + "</td></tr>");
        });
    },

    render: function () {
        const entity = AdminPage.entity();
        const search = String($("#admin-search").val() || "").toLowerCase();
        const cell = (column, row) => column.html ? column.html(row) : Utils.escape(column.value(row));
        const rows = AdminPage.rows.filter(row => search === "" ||
            entity.columns.some(c => c.value && String(c.value(row) ?? "").toLowerCase().includes(search)));
        if (rows.length === 0) {
            $("#admin-table").html("<tr><td>Nothing found.</td></tr>");
            return;
        }
        const head = "<thead><tr>" + entity.columns.map(c => "<th>" + c.label + "</th>").join("") + '<th style="text-align: right;">Actions</th></tr></thead>';
        const body = rows.map(function (row) {
            const id = row[entity.id];
            const extra = (entity.actions || []).map((a, i) =>
                '<button type="button" class="if-btn-small btn-action ' + (a.className || "") + '" data-action="' + i + '" data-id="' + id + '">' + a.label + "</button>").join("");
            return "<tr>" + entity.columns.map(c => "<td>" + cell(c, row) + "</td>").join("") +
                '<td style="text-align: right; white-space: nowrap;">' + extra +
                    '<button type="button" class="if-btn-small btn-edit" data-id="' + id + '"><i class="fa fa-pencil"></i> Edit</button>' +
                    '<button type="button" class="if-btn-small danger btn-delete" data-id="' + id + '"><i class="fa fa-trash"></i> Delete</button>' +
                "</td></tr>";
        }).join("");
        $("#admin-table").html(head + "<tbody>" + body + "</tbody>");
    },

    // ---------- Form: add / edit ----------
    options: function (lookup, key, label, keep) {
        return (AdminPage.lookups[lookup] || []).filter(row => !keep || keep(row)).map(row => [row[key], label(row)]);
    },

    // Loads the data for the <select> fields, then calls done().
    loadLookups: function (names, done) {
        let waiting = names.length;
        if (waiting === 0) { done(); return; }
        names.forEach(function (name) {
            RestClient.get(name, function (rows) {
                AdminPage.lookups[name] = rows;
                if (--waiting === 0) done();
            });
        });
    },

    visibleFields: function () {
        const mode = AdminPage.editing ? "edit" : "create";
        return AdminPage.entity().fields.filter(f => !f.mode || f.mode === mode);
    },

    openForm: function (row) {
        const entity = AdminPage.entity();
        AdminPage.editing = row || null;
        AdminPage.loadLookups(entity.lookups || [], function () {
            $("#admin-modal-title").text((row ? "Edit " : "Add ") + entity.singular);
            $("#admin-form-fields").html(AdminPage.visibleFields().map(f => AdminPage.fieldHtml(f, row)).join(""));
            $("#admin-modal").modal("show");
        });
    },

    fieldHtml: function (f, row) {
        const required = f.required === true || (f.required === "create" && !row);
        let value = row ? row[f.name] : "";
        if (value === null || value === undefined) value = "";
        if (f.type === "datetime-local") value = Utils.toLocalInput(value);
        if (f.type === "password") value = "";
        if (!row && f.default) value = f.default(); // e.g. role "user", status "booked", start date today
        const attrs = 'class="if-input" id="field-' + f.name + '" name="' + f.name + '"' + (required ? " required" : "") +
            (f.min !== undefined ? ' min="' + f.min + '"' : "") + (f.step ? ' step="' + f.step + '"' : "");
        let input;
        if (f.type === "select") {
            input = "<select " + attrs + '><option value="">Choose...</option>' + f.options().map(o =>
                '<option value="' + Utils.escape(o[0]) + '"' + (String(o[0]) === String(value) ? " selected" : "") + ">" + Utils.escape(o[1]) + "</option>").join("") + "</select>";
        } else if (f.type === "textarea") {
            input = "<textarea " + attrs + ">" + Utils.escape(value) + "</textarea>";
        } else {
            input = '<input type="' + f.type + '" ' + attrs + ' value="' + Utils.escape(value) + '">';
        }
        return '<div class="' + (f.wide ? "col-12" : "col-md-6") + '"><label class="if-label" for="field-' + f.name + '">' + Utils.escape(f.label) + (required ? " *" : "") + "</label>" + input +
            (f.help ? '<p style="font-size: 12px; color: #888; margin: -12px 0 15px;">' + Utils.escape(f.help) + "</p>" : "") + "</div>";
    },

    // Form -> JSON body. Empty optional fields: left out when adding, null (cleared) when editing.
    formBody: function () {
        const body = {};
        AdminPage.visibleFields().forEach(function (f) {
            let value = $("#field-" + f.name).val();
            value = typeof value === "string" && f.type !== "textarea" ? value.trim() : value;
            if (value === "" || value === null) {
                if (AdminPage.editing && f.type !== "password" && f.name !== "end_date") body[f.name] = null;
                return;
            }
            if (f.type === "datetime-local") value = Utils.toUtcSql(value);
            if (f.type === "select" && /^\d+$/.test(value)) value = Number(value);
            body[f.name] = value;
        });
        return body;
    },

    save: function () {
        const entity = AdminPage.entity();
        const body = AdminPage.formBody();
        const button = $("#admin-save").prop("disabled", true);
        const done = function () {
            button.prop("disabled", false);
            $("#admin-modal").modal("hide");
            toastr.success(entity.singular.charAt(0).toUpperCase() + entity.singular.slice(1) + " saved.");
            AdminPage.load(); // load again after every change
        };
        const failed = function (message) {
            button.prop("disabled", false);
            toastr.error(message); // the validation message of the backend (400)
        };
        if (AdminPage.editing) RestClient.put(entity.endpoint + "/" + AdminPage.editing[entity.id], body, done, failed);
        else RestClient.post(entity.endpoint, body, done, failed);
    },

    remove: function (row) {
        const entity = AdminPage.entity();
        Utils.confirm("Delete this " + entity.singular + "? This cannot be undone.", function () {
            RestClient.delete(entity.endpoint + "/" + row[entity.id], function () {
                toastr.success("Deleted.");
                AdminPage.load();
            }, function (message) {
                toastr.error(message); // e.g. "Move or delete the classes in this category first."
            });
        });
    },

    // GET /classes/{id}/bookings (admins only): who booked this class.
    showMembers: function (cls) {
        $("#admin-info-title").text("Members of " + cls.title);
        $("#admin-info-body").html('<p><i class="fa fa-spinner fa-spin"></i> Loading...</p>');
        $("#admin-info-modal").modal("show");
        RestClient.get("classes/" + cls.class_id + "/bookings", function (rows) {
            $("#admin-info-body").html(rows.length === 0 ? "<p>No bookings yet.</p>" :
                '<table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Booked on</th></tr></thead><tbody>' +
                rows.map(r => "<tr><td>" + Utils.escape(r.full_name) + "</td><td>" + Utils.escape(r.email) + "</td><td>" + Utils.escape(Utils.formatDateTime(r.booking_date)) + "</td></tr>").join("") +
                "</tbody></table>");
        });
    }
};
