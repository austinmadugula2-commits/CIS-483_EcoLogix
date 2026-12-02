class EcoCourier { 
    constructor(name, vehicle, battery) { 
        this.name = name; 
        this.vehicle = vehicle; 
        this.battery = battery; 
        this.status = "Ready for Delivery"; 
    } 
 
    updateStatus(newStatus) { 
        this.status = newStatus; 
    } 
} 
 
const courier = new EcoCourier("Student Courier", "Cart 03", null); 
const CART_ID = 3; 
const MILESTONES = ["Loaded", "En Route", "Delivered"]; 
 
// Delivery queue: every package that is not delivered yet, urgent first 
function loadQueue() { 
    $.getJSON(PHP_API + "get_packages.php?active=1") 
        .done(function (packages) { 
            const $queue = $("#queue").empty(); 
 
            if (packages.length === 0) { 
                $queue.append("<p>No deliveries waiting.</p>"); 
                return; 
            } 
 
            packages.forEach(function (packageItem) { 
                const $card = $('<div class="delivery"></div>'); 
 
                $("<h3></h3>") 
                    .text(packageItem.tracking + " to " + packageItem.destination) 
                    .appendTo($card); 
                $("<p></p>") 
                    .text("Priority: " + packageItem.priority + " | Status: " + packageItem.status) 
                    .appendTo($card); 
 
                MILESTONES.forEach(function (milestone) { 
                    $('<button type="button"></button>') 
                        .text(milestone) 
                        .attr("data-id", packageItem.id) 
                        .attr("data-status", milestone) 
                        .prop("disabled", milestone === packageItem.status) 
                        .appendTo($card); 
                }); 
 
                $queue.append($card); 
            }); 
        }) 
        .fail(function () { 
            showMessage("Could not load the delivery queue.", true); 
        }); 
} 
 
// One listener for every status button, including ones added later 
$("#queue").on("click", "button", function () { 
    const id = $(this).data("id"); 
    const status = $(this).data("status"); 
 
    $.post(PHP_API + "update_status.php", { id: id, status: status }) 
        .done(function () { 
            courier.updateStatus(status); 
            showMessage("Delivery updated to " + status + "."); 
            loadQueue(); 
        }) 
        .fail(function (xhr) { 
            showMessage(errorFrom(xhr, "Could not update the delivery."), true); 
        }); 
}); 
 
// Live battery level from the Node.js telemetry server 
function loadTelemetry() { 
    $.getJSON(NODE_API + "telemetry") 
        .done(function (data) { 
            const cart = data.carts.find(function (c) { return c.id === CART_ID; }); 
            courier.battery = cart.battery; 
            $("#cart-name").text(cart.name); 
            $("#battery").text(cart.battery + "%" + (cart.charging ? " (charging)" : "")); 
            $("#dispatch-alert").text(data.alerts.length ? data.alerts[0].message : ""); 
        }) 
        .fail(function () { 
            $("#battery").text("Telemetry offline (start the Node server)"); 
        }); 
} 
 
// Courier reports the battery level shown on the cart 
$("#battery-form").on("submit", function (event) { 
    event.preventDefault(); 
    const level = Number($("#battery-input").val()); 
 
    $.ajax({ 
        url: NODE_API + "carts/" + CART_ID + "/battery", 
        method: "POST", 
        contentType: "application/json", 
        data: JSON.stringify({ battery: level }) 
    }) 
        .done(function () { 
            showMessage("Battery level reported: " + level + "%."); 
            loadTelemetry(); 
        }) 
        .fail(function (xhr) { 
            showMessage(errorFrom(xhr, "Could not report the battery level."), true); 
        }); 
}); 
 
$(function () { 
    loadQueue(); 
    loadTelemetry(); 
    setInterval(loadTelemetry, 5000); 
}); 