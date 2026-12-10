async function loadDashboard() {

    const token = sessionStorage.getItem("token");
    const role = sessionStorage.getItem("role");

    if (!token || !role) {

        window.location.href = "index.html";
        return;
    }

    const response = await fetch(
        "/api/dashboard/" + role,
        {
            headers: {
                Authorization: "Bearer " + token
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {

        alert(data.message);
        logout();
        return;
    }

    document.getElementById("title")
        .textContent = data.title;

    const list = document.getElementById("features");

    data.features.forEach(function(feature) {

        const li = document.createElement("li");

        li.textContent = feature;

        list.appendChild(li);
    });
}

function logout() {

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");

    window.location.href = "index.html";
}

document.getElementById("logoutBtn")
    .addEventListener("click", logout);

loadDashboard();
