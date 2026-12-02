const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Simulated electric cart fleet
const carts = [
{ id: 1, name: "Cart 01", battery: 95, charging: false },
{ id: 2, name: "Cart 02", battery: 64, charging: false },
{ id: 3, name: "Cart 03", battery: 82, charging: false }
];

// Most recent dispatch alerts, newest first
const alerts = [];

function addAlert(message) {
alerts.unshift({ time: new Date().toISOString(), message: message });
alerts.splice(10);
console.log("ALERT:", message);
}

// Background task: every 5 seconds carts drain or charge,
// and a low battery triggers a dispatch alert
setInterval(function () {
carts.forEach(function (cart) {
if (cart.charging) {
cart.battery = Math.min(100, cart.battery + 5);
if (cart.battery === 100) {
cart.charging = false;
addAlert(cart.name + " is fully charged and back in service.");
}
} else {
cart.battery = Math.max(0, cart.battery - Math.floor(Math.random() * 3));
if (cart.battery < 20) {
cart.charging = true;
addAlert(cart.name + " battery at " + cart.battery + "%. Return it to the hub to charge.");
}
}
});
}, 5000);

// Live telemetry feed for the courier page
app.get("/api/telemetry", function (req, res) {
res.json({ carts: carts, alerts: alerts });
});

// Courier reports a battery reading
app.post("/api/carts/:id/battery", function (req, res) {
const cart = carts.find(function (c) { return c.id === Number(req.params.id); });
const battery = Number(req.body.battery);

if (!cart) {
return res.status(404).json({ error: "Unknown cart" });
}
if (!Number.isInteger(battery) || battery < 0 || battery > 100) {
return res.status(400).json({ error: "Battery must be a whole number from 0 to 100" });
}

cart.battery = battery;
cart.charging = false;
if (battery < 20) {
cart.charging = true;
addAlert(cart.name + " reported " + battery + "%. Return it to the hub to charge.");
}
res.json(cart);
});

app.listen(3000, function () {
console.log("CampusEco telemetry server running on http://localhost:3000");
});
