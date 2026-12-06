
document.addEventListener("DOMContentLoaded", async () => {
    const list = document.getElementById("bookings-list");
    if (!list) return;

    try {
        const response = await fetch("/api/my-bookings");
        const bookings = await response.json();

        list.replaceChildren();

        if (response.status === 401) {
            const message = document.createElement("p");
            message.textContent = "Для перегляду бронювань увійдіть в акаунт.";
            list.appendChild(message);
            return;
        }

        if (!response.ok) {
            throw new Error(bookings.error || "Помилка завантаження");
        }

        if (bookings.length === 0) {
            const message = document.createElement("p");
            message.textContent = "У вас поки немає бронювань.";
            list.appendChild(message);
            return;
        }

        bookings.forEach(booking => {
            const card = document.createElement("div");
            card.className = "booking-item";

const photo = document.createElement("img");
photo.src = booking.image;
photo.alt = booking.car_name;
photo.className = "booking-car-photo";
if (booking.car_name === "Skoda Octavia") {
    photo.style.transform = "scaleX(-1)";
}
card.appendChild(photo);

            const title = document.createElement("h3");
            title.textContent = booking.car_name;

            const dates = document.createElement("p");
            dates.textContent =
                `Період: ${booking.start_date} — ${booking.end_date}`;

            const price = document.createElement("p");
            price.textContent =
                `Вартість: ${booking.total_price} грн`;

            
const cancelButton = document.createElement("button");
cancelButton.type = "button";
cancelButton.textContent = "Скасувати бронювання";
cancelButton.className = "cancel-booking-btn";

cancelButton.addEventListener("click", async () => {
    const confirmed = confirm(
        "Ви впевнені, що хочете скасувати бронювання?"
    );

    if (!confirmed) return;

    cancelButton.disabled = true;

    try {
        const response = await fetch(
            `/api/my-bookings/${booking.id}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Помилка скасування");
        }

        card.remove();

        if (!list.querySelector(".booking-item")) {
            list.textContent = "У вас поки немає бронювань.";
        }
    } catch (error) {
        alert(error.message);
        cancelButton.disabled = false;
    }
});

card.append(title, dates, price, cancelButton);

            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.textContent = "Не вдалося завантажити бронювання.";
    }
});
