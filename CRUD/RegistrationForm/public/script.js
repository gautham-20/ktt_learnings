const form = document.getElementById("studentForm");
const base = "/api/students";

let student = null;


// Uppercase
function toUpper(input) {
    input.value = input.value.toUpperCase();
}

// Transport
function syncTransport() {
    const transport = document.getElementById("transportRequired");

    transport.disabled =
        form.elements.accommodation.value !== "DAY SCHOLAR";

    if (transport.disabled) {
        transport.checked = false;
    }
}

form.querySelectorAll('[name="accommodation"]').forEach(function (input) {
    input.onchange = syncTransport;
});

// Common API function
async function api(url, method = "GET", body) {
    const res = await fetch(url, { method, body });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message);
    }

    return data;
}

// CREATE and UPDATE
form.onsubmit = async function (event) {
    event.preventDefault();

    document.getElementById("submitButton").disabled = true;

    try {
        const data = new FormData(form);

        data.set(
            "transportRequired",
            document.getElementById("transportRequired").checked
        );

        if (!document.getElementById("photo").files.length) {
            data.delete("photo");
        }

        const result = await api(
            student ? `${base}/${student.id}` : base,
            student ? "PUT" : "POST",
            data
        );

        form.reset();

        document.getElementById("message").textContent =
            result.message;

        await loadStudents();

    } catch (error) {
        document.getElementById("message").textContent =
            error.message;

    } finally {
        document.getElementById("submitButton").disabled = false;
    }
};

// READ
async function loadStudents() {
    const students = await api(base);
    const table = document.getElementById("studentTable");

    table.textContent = "";

    for (const s of students) {
        const row = table.insertRow();

        row.insertCell().textContent = s.id;

        const cell = row.insertCell();

        if (s.hasPhoto) {
            const img = document.createElement("img");

            img.src = `${base}/${s.id}/photo`;
            img.width = 50;
            img.alt = "Student photo";

            cell.append(img);
        }

        const fields = [
            "name", "email", "phone", "emergencyPhone",
            "dob", "age", "gender", "bloodGroup",
            "address", "registrationNo", "department",
            "year", "skills", "accommodation",
            "transportRequired", "portfolio", "remarks"
        ];

        for (const field of fields) {
            let value = s[field];

            if (field === "transportRequired") {
                value = value ? "YES" : "NO";
            }

            if (Array.isArray(value)) {
                value = value.join(", ");
            }

            row.insertCell().textContent = value ?? "";
        }

        const actions = row.insertCell();

        const edit = document.createElement("button");
        edit.textContent = "Edit";

        edit.onclick = function () {
            editStudent(s);
        };

        const remove = document.createElement("button");
        remove.textContent = "Delete";

        remove.onclick = function () {
            deleteStudent(s.id);
        };

        actions.append(edit, remove);
    }
}

// EDIT
function editStudent(s) {
    form.reset();
    student = s;

    for (const input of form.elements) {

        if (!input.name || input.type === "file") {
            continue;
        }

        const value = s[input.name];

        if (input.type === "radio") {
            input.checked = input.value === value;

        } else if (input.name === "skills") {
            input.checked = (value || []).includes(input.value);

        } else if (input.type === "checkbox") {
            input.checked = Boolean(value);

        } else {
            input.value = value ?? "";
        }
    }

    syncTransport();

    document.getElementById("submitButton").textContent = "Update";

    window.scrollTo(0, 0);
}

// DELETE
async function deleteStudent(id) {

    if (!confirm("Delete this student?")) {
        return;
    }

    try {
        const result = await api(base + "/" + id, "DELETE");

        if (student?.id === id) {
            form.reset();
        }

        document.getElementById("message").textContent =
            result.message;

        await loadStudents();

    } catch (error) {
        document.getElementById("message").textContent =
            error.message;
    }
}

// RESET
form.onreset = function () {
    student = null;

    document.getElementById("submitButton").textContent = "Register";

    document.getElementById("transportRequired").disabled = true;

    document.getElementById("transportRequired").checked = false;
};

// Initial load
syncTransport();

loadStudents().catch(function (error) {
    document.getElementById("message").textContent = error.message;
});