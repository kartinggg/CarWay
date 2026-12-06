
document.addEventListener("DOMContentLoaded", async () => {
    const accountBtn = document.getElementById("account-btn");

    if (!accountBtn) return;

    try {
        const response = await fetch("/api/me");

        if (!response.ok) {
            throw new Error("Помилка перевірки входу");
        }

        const data = await response.json();

       
if (data.user) {
    accountBtn.textContent = data.user.name;
    accountBtn.title = "Натисніть, щоб вийти";

    accountBtn.onclick = async () => {
        const confirmed = confirm("Вийти з облікового запису?");
        if (!confirmed) return;

        try {
            const response = await fetch("/api/logout", {
                method: "POST"
            });

            if (!response.ok) {
                throw new Error("Помилка виходу");
            }

            window.location.href = "index.html";
        } catch (error) {
            alert("Не вдалося вийти з акаунта.");
            console.error(error);
        }
    };
}
 else {
            accountBtn.textContent = "Увійти";
            accountBtn.onclick = () => {
                window.location.href = "register.html";
            };
        }
    } catch (error) {
        console.error(error);
    }
});
