loadEmployees();

// Load all employees
async function loadEmployees() {

    try {
        const response = await fetch("/api/employees");

        if (!response.ok) {
            alert("Failed to load employees");
            return;
        }

        const employees = await response.json();

        if (!Array.isArray(employees)) {
            alert("Unexpected response from server");
            return;
        }

        const table = document.getElementById("employeeTable");

        // Clear old rows
        table.textContent = "";

        employees.forEach(function(employee) {

            // Create row
            const row = document.createElement("tr");


            // ID
            const idCell = document.createElement("td");
            idCell.textContent = employee.id;


            // Name
            const nameCell = document.createElement("td");
            nameCell.textContent = employee.name;


            // Email
            const emailCell = document.createElement("td");
            emailCell.textContent = employee.email;


            // Department
            const departmentCell = document.createElement("td");
            departmentCell.textContent = employee.department;


            // Salary
            const salaryCell = document.createElement("td");
            salaryCell.textContent = employee.salary;


            // Action cell
            const actionCell = document.createElement("td");


            // Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";

            editButton.addEventListener("click", function() {
                editEmployee(employee.id);
            });


            // Delete button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {
                deleteEmployee(employee.id);
            });


            // Add buttons to action cell
            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);


            // Add cells to row
            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(emailCell);
            row.appendChild(departmentCell);
            row.appendChild(salaryCell);
            row.appendChild(actionCell);


            // Add row to table
            table.appendChild(row);
        });
    } catch (error) {
        alert("Failed to load employees: " + error.message);
    }
}

async function saveEmployee() {

    // Get values from form
    const id = document.getElementById("employeeId").value;
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const department = document.getElementById("department").value;
    const salary = document.getElementById("salary").value;

    // Create employee object
    const employee = {
        name: name,
        email: email,
        department: department,
        salary: salary
    };

    try {
        // If id exists → UPDATE, otherwise → CREATE
        const url = id ? "/api/employees/" + id : "/api/employees";
        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(employee)
        });

        if (!response.ok) {
            const data = await response.json().catch(function() {
                return {};
            });

            const details = data.errors ? "\n" + data.errors.join("\n") : "";

            alert((data.message || "Failed to save employee") + details);
            return;
        }

        // Clear form
        clearForm();

        // Reload table
        loadEmployees();
    } catch (error) {
        alert("Failed to save employee: " + error.message);
    }
}

async function editEmployee(id) {

    try {
        // Get one employee from backend
        const response = await fetch("/api/employees/" + id);

        if (!response.ok) {
            alert("Failed to load employee");
            return;
        }

        const employee = await response.json();

        // Put employee data into form
        document.getElementById("employeeId").value = employee.id;
        document.getElementById("name").value = employee.name;
        document.getElementById("email").value = employee.email;
        document.getElementById("department").value = employee.department;
        document.getElementById("salary").value = employee.salary;
    } catch (error) {
        alert("Failed to load employee: " + error.message);
    }
}

async function deleteEmployee(id) {

    try {
        // Send DELETE request
        const response = await fetch("/api/employees/" + id, {
            method: "DELETE"
        });

        if (!response.ok) {
            const data = await response.json().catch(function() {
                return {};
            });

            alert(data.message || "Failed to delete employee");
            return;
        }

        // Refresh table
        loadEmployees();
    } catch (error) {
        alert("Failed to delete employee: " + error.message);
    }
}

function clearForm() {

    document.getElementById("employeeId").value = "";
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
    document.getElementById("department").value = "";
    document.getElementById("salary").value = "";
}
