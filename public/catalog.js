const priceRange = document.getElementById("price-range");
const priceValue = document.getElementById("price-value");

priceRange.addEventListener("input", function () {
    priceValue.textContent = priceRange.value;
});

const applyButton = document.querySelector(".apply-filters");
const carCards = document.querySelectorAll(".car-card");
let availableCars = null;
const brandSelect = document.getElementById("car-brand");
const bodySelect = document.getElementById("body-type");
const transmissionSelect = document.getElementById("transmission");

   function saveFilterSettings() {
    const settings = {
        brand: brandSelect.value,
        body: bodySelect.value,
        transmission: transmissionSelect.value,
        price: priceRange.value
    };

    localStorage.setItem("carwayFilters", JSON.stringify(settings));
}

function loadFilterSettings() {
    const saved = localStorage.getItem("carwayFilters");

    if (!saved) return;

    try {
        const settings = JSON.parse(saved);

        brandSelect.value = settings.brand;
        bodySelect.value = settings.body;
        transmissionSelect.value = settings.transmission;
        priceRange.value = settings.price;

        priceValue.textContent = priceRange.value;
    } catch (error) {
        console.error("Помилка відновлення налаштувань:", error);
    }
}

loadFilterSettings();
applyButton.addEventListener("click", function () {
    saveFilterSettings();
    const selectedBrand = brandSelect.value.toLowerCase();
    const maxPrice = Number(priceRange.value);
const selectedBody = bodySelect.value;
const selectedTransmission = transmissionSelect.value;
    carCards.forEach(function (card) {
        const carName = card.querySelector("h2").textContent.toLowerCase();
        const priceText = card.querySelector(".car-info p").textContent;
        const carPrice = Number(priceText.replace(/\D/g, ""));

        const matchesBrand =
            selectedBrand === "all" || carName.includes(selectedBrand);

        const matchesPrice = carPrice <= maxPrice;
const matchesBody =
    selectedBody === "all" || card.dataset.body === selectedBody;
    const matchesTransmission =
    selectedTransmission === "all" ||
    card.dataset.transmission === selectedTransmission;
        const matchesAvailability =
    availableCars === null ||
    availableCars.has(carName.trim());

card.style.display =
    matchesBrand &&
    matchesPrice &&
    matchesBody &&
    matchesTransmission &&
    matchesAvailability ? "" : "none";
    });
});
if (localStorage.getItem("carwayFilters")) {
    applyButton.click();
}
const sortSelect = document.getElementById("sort-cars");
const carsGrid = document.querySelector(".cars-grid");

const originalOrder = Array.from(carsGrid.querySelectorAll(".car-card"));

sortSelect.addEventListener("change", function () {
    const cards = [...originalOrder];

    if (sortSelect.value === "price-asc") {
        cards.sort((a, b) => getPrice(a) - getPrice(b));
    }

    if (sortSelect.value === "price-desc") {
        cards.sort((a, b) => getPrice(b) - getPrice(a));
    }

    cards.forEach(card => carsGrid.appendChild(card));
});

function getPrice(card) {
    const priceText = card.querySelector(".car-info p").textContent;
    return Number(priceText.replace(/\D/g, ""));
}

const favorites = document.querySelectorAll(".favorite");

favorites.forEach(function (heart) {
    heart.style.cursor = "pointer";

    heart.addEventListener("click", function () {
        if (heart.textContent === "♡") {
            heart.textContent = "♥";
            heart.style.color = "#9742F3";
        } else {
            heart.textContent = "♡";
            heart.style.color = "#33005B";
        }
    });
});

const rentButtons = document.querySelectorAll(".car-card button");

rentButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const card = button.closest(".car-card");

        const carName = card.querySelector("h2").textContent;
        const carPrice = card.querySelector(".car-info p").textContent;
        const carImage = card.querySelector("img").getAttribute("src");

       const searchParams = new URLSearchParams(window.location.search);

const params = new URLSearchParams({
    name: carName,
    price: carPrice,
    image: carImage,
    start: searchParams.get("start") || "",
    end: searchParams.get("end") || ""
});

        window.location.href = "booking.html?" + params.toString();
    });
});
async function checkAvailableCars() {
    const searchParams = new URLSearchParams(window.location.search);

    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (!start || !end) return;

    try {
        const response = await fetch(
            "/api/cars?start=" + encodeURIComponent(start) +
            "&end=" + encodeURIComponent(end)
        );

        if (!response.ok) {
            throw new Error("Помилка перевірки доступності");
        }

        const cars = await response.json();

        availableCars = new Set(
            cars.map(car => car.name.toLowerCase().trim())
        );

        applyButton.click();

        if (availableCars.size === 0) {
            alert("На вибрані дати немає вільних автомобілів.");
        }

    } catch (error) {
        console.error(error);

        availableCars = new Set();
        applyButton.click();

        alert("Не вдалося перевірити доступність автомобілів.");
    }
}

checkAvailableCars();
