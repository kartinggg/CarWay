
const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
const license_number = document.getElementById("register-license").value.trim();
    registerMessage.textContent = "Реєстрація...";

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
           body: JSON.stringify({ name, email, password, license_number })
        });

        const data = await response.json();

        if (!response.ok) {
            registerMessage.textContent =
                data.error || "Помилка реєстрації.";
            return;
        }

        registerMessage.textContent = "Реєстрація успішна!";

        window.location.href = "catalog.html";

    } catch (error) {
        registerMessage.textContent =
            "Не вдалося зв'язатися із сервером.";
        console.error(error);
    }
});
