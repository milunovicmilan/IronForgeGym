<?php
// Logged-in users: the weather widget on the dashboard (external API: Open-Meteo).
Flight::route('GET /weather/sarajevo', function () { Flight::json(Flight::weatherService()->getSarajevo()); })
    ->addMiddleware(new AuthMiddleware());
