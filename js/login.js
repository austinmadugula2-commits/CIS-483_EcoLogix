$("#login-form").on("submit", function (event) {
event.preventDefault();

$.post(PHP_API + "login.php", $(this).serialize())
.done(function (data) {
showMessage("Welcome, " + data.name + "! Opening the " + data.role + " portal...");
setTimeout(function () {
window.location.href = data.redirect;
}, 1200);
})
.fail(function (xhr) {
showMessage(errorFrom(xhr, "Login failed."), true);
});
});
