
const booking = JSON.parse(sessionStorage.getItem("carwayBooking") || "null");

if (booking) {
    document.getElementById("confirm-car").textContent = booking.car;
    document.getElementById("confirm-name").textContent = booking.name;
    document.getElementById("confirm-start").textContent = booking.start;
    document.getElementById("confirm-end").textContent = booking.end;
    document.getElementById("confirm-total").textContent = booking.total + " грн";
} else {
    document.querySelector(".confirmation-card h1").textContent =
        "Бронювання не знайдено";

    document.querySelector(".confirmation-card > p").textContent =
        "Спочатку заповніть форму бронювання.";

    document.querySelector(".confirmation-icon").style.display = "none";
    document.querySelector(".confirmation-details").style.display = "none";
}
