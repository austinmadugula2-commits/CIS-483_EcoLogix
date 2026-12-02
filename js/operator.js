class Package {
    constructor(tracking, weight, dimensions, destination, priority) {
        this.tracking = tracking;
        this.weight = weight;
        this.dimensions = dimensions;
        this.destination = destination;
        this.priority = priority;
        this.status = "Checked In";
    }
}

// Load packages from MySQL
function loadPackages() {
    $.getJSON(PHP_API + "get_packages.php")
        .done(renderPackages)
        .fail(function () {
            showMessage("Could not load packages. Is XAMPP running?", true);
        });
}

// Display packages safely in the table
function renderPackages(packages) {
    const $tbody = $("tbody").empty();

    packages.forEach(function (packageItem) {
        const $row = $("<tr></tr>");

        [
            packageItem.tracking,
            packageItem.destination,
            packageItem.priority,
            packageItem.status
        ].forEach(function (value) {
            $("<td></td>").text(value).appendTo($row);
        });

        if (packageItem.priority === "Urgent") {
            $row.addClass("urgent");
        }

        $tbody.append($row);
    });
}

// Save a new package to MySQL
$("form").on("submit", function (event) {
    event.preventDefault();
    const form = this;

    const newPackage = new Package(
        $("#tracking").val().trim().toUpperCase(),
        $("#weight").val(),
        $("#dimensions").val().trim(),
        $("#destination").val(),
        $("#priority").val()
    );

    $.post(PHP_API + "add_package.php", {
        tracking: newPackage.tracking,
        weight: newPackage.weight,
        dimensions: newPackage.dimensions,
        destination: newPackage.destination,
        priority: newPackage.priority
    })
        .done(function () {
            showMessage("Package " + newPackage.tracking + " checked in.");
            form.reset();
            loadPackages();
        })
        .fail(function (xhr) {
            showMessage(
                errorFrom(xhr, "Could not save package."),
                true
            );
        });
});

$(function () {
    loadPackages();
});