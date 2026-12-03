# CIS-483 EcoLogix

MNSU CampusEco is a campus logistics web application designed to help manage package deliveries at Minnesota State University, Mankato.

## Team Members

- **IBRAHIM TRAORE**
- **AUSTIN MADUGULA**
- **SIFAN ADUGNA**
- **RUTH MECHEGIA**

## Phase 1

Phase 1 focuses on the static frontend interface using HTML and CSS.

The project includes:

- Central Hub Operator interface
- Eco-Transit Courier interface
- Campus End User interface
- User registration page
- Shared navigation and styling
- HTML5 form validation

## Phase 2

JavaScript classes (Package, EcoCourier), event listeners, jQuery DOM updates, and mobile-first media queries.

## Phase 3

- PHP + MySQL endpoints in `php/` using prepared statements, server-side validation and `password_hash`
- AJAX with JSON: jQuery on the operator, courier and register pages; AngularJS `$http` on the end-user page
- Node.js telemetry server in `server/` simulating cart batteries and dispatch alerts

## How to run

1. Start Apache and MySQL in XAMPP and put this folder in `htdocs`.
2. In phpMyAdmin create a database `campuseco`, then import `sql/campuseco.sql` and `sql/campuseco_update.sql`.
3. `cd server`, `npm install`, `npm start` (runs on port 3000).
4. Open http://localhost/CIS-483_EcoLogix/index.html
