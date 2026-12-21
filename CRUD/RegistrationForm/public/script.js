const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");

let editingId = null; //while editing the id will assign

// Common reusable API function backend to frontend
async function api(url, method = "GET", data) {

    const response = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message);
    }

    return result;
}

// CREATE and UPDATE
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value
    };

    try {

        if (editingId === null) {
//endpoints, HTTP Nmethod, data to be sent in body { }
            await api("/api/students", "POST", student);

            document.getElementById("message").textContent = "Student registered";

        } else {

            await api("/api/students/" + editingId, "PUT", student);

            document.getElementById("message").textContent = "Student updated";

        }

        editingId = null;

        form.reset();

        document.getElementById("submitButton").textContent = "Register";

        await loadStudents();

    } catch (err) {

        document.getElementById("message").textContent = err.message;

    }
});

// READ
async function loadStudents() {

    const students = await api("/api/students");

    table.textContent = "";

    students.forEach(function (student) {

        const row = table.insertRow();

        row.insertCell().textContent = student.id;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.email;
        row.insertCell().textContent = student.phone;

        const actions = row.insertCell();

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.onclick = function () {
            editStudent(student);
        };

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function () {
            deleteStudent(student.id);
        };

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

    });
}

// EDIT
function editStudent(student) {

    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("phone").value = student.phone;

    editingId = student.id;

    document.getElementById("submitButton").textContent = "Update";
}

// DELETE
async function deleteStudent(id) {

    if (!confirm("Delete this student?")) {
        return;
    }

    try {

        await api("/api/students/" + id, "DELETE");

        if (editingId === id) {
            editingId = null;
            form.reset();
            document.getElementById("submitButton").textContent = "Register";
        }

        document.getElementById("message").textContent = "Student deleted";

        await loadStudents();

    } catch (err) {

        document.getElementById("message").textContent = err.message;

    }
}

loadStudents().catch(function (err) {
    document.getElementById("message").textContent = err.message;
});