
const params = new URLSearchParams(window.location.search);

const carName = params.get("name");
const carPrice = params.get("price");
const carImage = params.get("image");

if (carName && carPrice && carImage) {
    document.getElementById("booking-car-name").textContent = carName;
    document.getElementById("booking-car-price").textContent = carPrice;
    document.getElementById("booking-car-image").src = carImage;
    document.getElementById("booking-car-image").alt = carName;
}

const startDate = document.getElementById("booking-start");
const endDate = document.getElementById("booking-end");

const rentalDays = document.getElementById("rental-days");
const rentalTotal = document.getElementById("rental-total");

function calculateRental() {
    const start = startDate.value;
    const end = endDate.value;

    if (!start || !end) {
        rentalDays.textContent = "0";
        rentalTotal.textContent = "0";
        return;
    }

    const startTime = Date.parse(start + "T00:00:00Z");
    const endTime = Date.parse(end + "T00:00:00Z");

    const days = Math.round(
        (endTime - startTime) / (1000 * 60 * 60 * 24)
    );

    if (days <= 0) {
        rentalDays.textContent = "0";
        rentalTotal.textContent = "0";
        return;
    }

    const priceText = document.getElementById("booking-car-price").textContent;
    const pricePerDay = Number(priceText.replace(/\D/g, ""));

    rentalDays.textContent = days;
    rentalTotal.textContent = (days * pricePerDay).toLocaleString("uk-UA");
}


const today = new Date();
const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

startDate.min = localToday;
endDate.min = localToday;

const selectedStart = params.get("start");
const selectedEnd = params.get("end");

if (selectedStart && selectedStart >= localToday) {
    startDate.value = selectedStart;
}

if (selectedEnd && startDate.value &&
    selectedEnd > startDate.value) {
    endDate.value = selectedEnd;
}

calculateRental();

startDate.addEventListener("change", function () {
    endDate.min = startDate.value || localToday;

    if (endDate.value && endDate.value <= startDate.value) {
        endDate.value = "";
    }

    calculateRental();
});

endDate.addEventListener("change", function () {
    calculateRental();
});



document.getElementById("booking-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("booking-name").value.trim();
    const phone = document.getElementById("booking-phone").value.trim();
    const start = startDate.value;
    const end = endDate.value;

    if (!name || !phone || !start || !end || Number(rentalDays.textContent) <= 0) {
        alert("Перевірте правильність заповнення форми.");
        return;
    }

    const carName = document.getElementById("booking-car-name").textContent;

    try {
        const carsResponse = await fetch("/api/cars");
        if (!carsResponse.ok) throw new Error("Не вдалося отримати автомобілі.");

        const cars = await carsResponse.json();
        const selectedCar = cars.find(car => car.name === carName);

        if (!selectedCar) {
            alert("Автомобіль не знайдено в базі даних.");
            return;
        }

        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                car_id: selectedCar.id,
                customer_name: name,
                phone: phone,
                start_date: start,
                end_date: end
            })
        });

        const booking = await response.json();

        if (!response.ok) {
            alert(booking.error || "Помилка бронювання.");
            return;
        }

        sessionStorage.setItem("carwayBooking", JSON.stringify(booking));
        window.location.href = "confirmation.html";

    } catch (error) {
        alert("Не вдалося зв'язатися із сервером CarWay.");
        console.error(error);
    }
    });