// Small helpers shared by the page scripts.
const Utils = {
    // Every value from the API is escaped before it is put into HTML (no HTML/script injection).
    escape: function (value) {
        return $("<div>").text(value === null || value === undefined ? "" : String(value)).html();
    },

    // Form fields -> object: { name: value }. Empty optional fields are left out.
    formData: function (selector) {
        const data = {};
        $(selector).serializeArray().forEach(function (field) {
            const value = field.value.trim();
            if (value !== "") data[field.name] = value;
        });
        return data;
    },

    // Image from frontend/assets (file name) or a full https:// URL; a default when empty.
    imageUrl: function (image, fallback) {
        if (!image) return "assets/" + (fallback || "hero-1.jpg");
        return /^https:\/\//.test(image) ? image : "assets/" + image;
    },

    // The database stores times in UTC ("2026-12-17 17:00:00"); show them in the visitor's time.
    parseUtc: function (value) {
        return value ? new Date(String(value).replace(" ", "T") + "Z") : null;
    },
    parseDate: function (value) {
        return value ? new Date(String(value) + "T00:00:00") : null;
    },
    formatDateTime: function (value) {
        const date = Utils.parseUtc(value);
        return date ? date.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "-";
    },
    formatDate: function (value) {
        const date = Utils.parseDate(value);
        return date ? date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";
    },
    // UTC SQL datetime -> value for <input type="datetime-local"> in local time, and back.
    toLocalInput: function (value) {
        const date = Utils.parseUtc(value);
        if (!date) return "";
        const pad = n => String(n).padStart(2, "0");
        return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
    },
    toUtcSql: function (localValue) {
        const date = new Date(localValue);
        return date.toISOString().slice(0, 19).replace("T", " ");
    },
    todayIso: function () {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    },

    // The active membership: started on or before today, ends today or later.
    activeMembership: function (memberships) {
        const today = Utils.todayIso();
        return memberships.find(m => m.start_date <= today && m.end_date >= today) || null;
    },

    price: function (value) {
        return Number(value).toFixed(2).replace(/\.00$/, "") + " KM";
    },

    // Confirmation dialog (Bootstrap modal in index.html) instead of the browser's confirm().
    confirm: function (message, onYes) {
        $("#confirm-modal-message").text(message);
        $("#confirm-modal-yes").off("click").on("click", function () {
            $("#confirm-modal").modal("hide");
            onYes();
        });
        $("#confirm-modal").modal("show");
    },

    // Loading / empty / error placeholders for lists.
    placeholder: function (text, icon) {
        return '<div class="col-lg-12 api-placeholder"><i class="fa ' + (icon || "fa-spinner fa-spin") + '"></i><p>' + Utils.escape(text) + "</p></div>";
    }
};

// Weather widget, used on the user dashboard and in the admin overview.
// GET /weather/sarajevo -> backend WeatherService -> Open-Meteo. If the external API is down the
// backend answers 503 with a friendly message and the rest of the page keeps working.
const WeatherWidget = {
    load: function (selector) {
        $(selector).html('<p style="color: #c4c4c4;"><i class="fa fa-spinner fa-spin"></i> Loading the weather...</p>');
        RestClient.get("weather/sarajevo", function (w) {
            $(selector).html(
                '<div class="row align-items-center">' +
                    '<div class="col-md-4"><div class="weather-temp">' + Math.round(w.temperature_c) + '&deg;C</div>' +
                        '<p style="color: #f36100; font-weight: 600; margin: 8px 0 0;">' + Utils.escape(w.condition) + "</p></div>" +
                    '<div class="col-md-8">' +
                        '<div class="if-row"><span>Wind</span><strong>' + Utils.escape(w.wind_kmh) + " km/h</strong></div>" +
                        '<div class="if-row"><span>Precipitation</span><strong>' + Utils.escape(w.precipitation_mm) + " mm</strong></div>" +
                        '<div class="if-row"><span>Observed</span><strong>' + Utils.escape(Utils.formatDateTime(String(w.observed_at).replace("T", " "))) + "</strong></div>" +
                    "</div>" +
                "</div>" +
                '<div class="weather-advice"><i class="fa fa-lightbulb-o" style="color: #f36100;"></i> ' + Utils.escape(w.advice) + "</div>" +
                '<p style="color: #888; font-size: 12px; margin: 10px 0 0;">Source: ' + Utils.escape(w.source) + "</p>");
        }, function (message) {
            $(selector).html('<p style="color: #c4c4c4; margin: 0;"><i class="fa fa-cloud" style="color: #888;"></i> ' + Utils.escape(message) + "</p>");
        });
    }
};
