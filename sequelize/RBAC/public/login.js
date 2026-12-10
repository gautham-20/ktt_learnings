document.getElementById("loginForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const response = await fetch("/api/auth/login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    const data = await response.json();

    if (response.ok) {

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("role", data.role);

        window.location.href = "dashboard.html";

    } else {

        document.getElementById("message")
            .textContent = data.message;
    }
});
