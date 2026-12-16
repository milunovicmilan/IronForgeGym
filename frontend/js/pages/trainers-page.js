// Trainers view: the team comes from GET /trainers (public).
const TrainersPage = {
    init: function () {
        TrainersPage.load();
    },

    load: function () {
        $("#trainersGrid").html(Utils.placeholder("Loading trainers..."));
        RestClient.get("trainers", function (trainers) {
            TrainersPage.render(trainers);
        }, function (message) {
            $("#trainersGrid").html(Utils.placeholder(message, "fa-exclamation-triangle"));
        });
    },

    render: function (trainers) {
        if (trainers.length === 0) {
            $("#trainersGrid").html(Utils.placeholder("Our team will be introduced soon.", "fa-users"));
            return;
        }
        const html = trainers.map(function (t) {
            const years = Number(t.experience_years) > 0 ? Number(t.experience_years) + " years of coaching experience" : "New to our team";
            return '<div class="col-lg-4 col-md-6">' +
                '<div class="ts-item" style="margin-bottom: 30px; position: relative; overflow: hidden; width: 100%; height: 400px;">' +
                    '<img src="' + Utils.escape(Utils.imageUrl(t.image, "hero-3.jpg")) + '" alt="' + Utils.escape(t.full_name) + '" style="width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block;">' +
                    '<div class="ts_text" style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(0, 0, 0, 0.8); padding: 20px; color: white;">' +
                        '<h4 style="margin: 0 0 5px 0; color: white;">' + Utils.escape(t.full_name) + "</h4>" +
                        '<span style="color: #c4c4c4; font-size: 14px;">' + Utils.escape(t.specialization || "Trainer") + "</span>" +
                        '<p style="color: #c4c4c4; font-size: 13px; margin: 15px 0 0 0;">' + Utils.escape(years) + "</p>" +
                        (t.email ? '<p style="color: #f36100; font-size: 13px; margin: 5px 0 0 0;"><i class="fa fa-envelope"></i> ' + Utils.escape(t.email) + "</p>" : "") +
                    "</div>" +
                "</div>" +
            "</div>";
        }).join("");
        $("#trainersGrid").html(html);
    }
};
