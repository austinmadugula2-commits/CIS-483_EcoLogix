const app = angular.module("campusEcoApp", []);

app.controller("TrackingController", function ($scope, $http) {
    $scope.trackingNumber = "";
    $scope.pkg = null;
    $scope.error = "";
    $scope.preference = "Front Desk";

    // Retrieve package information from MySQL through PHP
    $scope.trackPackage = function () {
        $scope.error = "";
        $scope.pkg = null;

        $http.get("../php/get_package.php", {
            params: {
                tracking: $scope.trackingNumber
            }
        })
        .then(function (response) {
            $scope.pkg = response.data;
        }, function (response) {
            $scope.error =
                (response.data && response.data.error)
                || "Lookup failed.";
        });
    };
});