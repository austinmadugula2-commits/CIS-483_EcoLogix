$("form").on("submit", function (event) {
event.preventDefault();
const form = this;

$.post(PHP_API + "register.php", $(form).serialize())
.done(function () {
showMessage("Account created. Your password is stored as a secure hash.");
form.reset();
})
.fail(function (xhr) {
showMessage(errorFrom(xhr, "Registration failed."), true);
});
});
