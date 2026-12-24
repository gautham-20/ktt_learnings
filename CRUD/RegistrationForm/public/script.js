const form = document.getElementById("studentForm");

const base = "/api/students";

const submitButton = document.getElementById("submitButton");

const message = document.getElementById("message");

let student = null;

// Pagination, search and sorting
let currentPage = 1;
let totalPages = 0;
const limit = 10;
let search = "";
let sort = "id";
let order = "ASC";

let requestId = 0;

// Name validation

function onlyAlphabets(input) {
  input.value = input.value
    .replace(/[^A-Za-z ]/g, "") 
    .replace(/ +/g, " ")
    .trimStart()
    .toUpperCase();
}

// Number validation

function onlyNumbers(input) {
  input.value = input.value.replace(/[^0-9]/g, "");
}

// Uppercase and leading whitespace

function toUpper(input) {
  input.value = input.value.trimStart().toUpperCase();
}

// Registration number

function registrationNumber(input) {
  input.value = input.value.replace(/[^A-Za-z0-9/-]/g, "").toUpperCase();
}

// Email

function validateEmail(input) {
  input.value = input.value.replace(/\s/g, "").toLowerCase();
}

// Trim whitespace

function trimValue(input) {
  input.value = input.value.trim();
}

// Calculate age

function ageFromDOB() {
  const dobInput = document.getElementById("dob");
  const ageInput = document.getElementById("age");

  dobInput.setCustomValidity(""); //clear the previous validation error

  if (!dobInput.value) {
    ageInput.value = "";
    return;
  }

  const dob = new Date(dobInput.value + "T00:00:00");
  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();

  if (
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
  ) {
    age--;
  }

  if (age < 15 || age > 90) {
    ageInput.value = "";

    dobInput.setCustomValidity("Age must be between 15 and 90");

    return;
  }

  ageInput.value = age;
}

// Photo validation

function validatePhoto(input) {
  const file = input.files[0];

  input.setCustomValidity("");

  if (file && (file.size === 0 || file.size > 100 * 1024)) {
    input.setCustomValidity("Select a non-empty JPEG photo up to 100 KB");
    input.reportValidity();
  } else if (file && file.type && file.type !== "image/jpeg") {
    input.setCustomValidity("Select a JPEG photo");
    input.reportValidity();
  }
}

// Clear selected photo

document.getElementById("clearPhoto").onclick = function () {
  const photo = document.getElementById("photo");
  photo.value = "";
  photo.setCustomValidity("");
};

// Transport

function syncTransport() {
  const transport = document.getElementById("transportRequired");

  transport.disabled = form.elements.accommodation.value !== "DAY SCHOLAR";

  if (transport.disabled) {
    transport.checked = false;
  }
}

form.querySelectorAll('[name="accommodation"]').forEach(function (input) {
  input.onchange = syncTransport;
});

// Common API function

async function api(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    body,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || "Request failed (" + res.status + ")");
  }

  return data;
}

// CREATE and UPDATE

form.onsubmit = async function (event) {
  event.preventDefault();

  if (submitButton.disabled) {
    return;
  }

  ageFromDOB();
  syncTransport();

  if (!form.reportValidity()) {
    return;
  }

  submitButton.disabled = true;

  try {
    const data = new FormData(form);

    data.set(
      "transportRequired",
      document.getElementById("transportRequired").checked,
    );

    if (!document.getElementById("photo").files.length) {
      data.delete("photo");
    }

    const result = await api(
      student ? base + "/" + student.id : base,
      student ? "PUT" : "POST",
      data,
    );

    form.reset();

    message.textContent = result.message;

    await loadStudents();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
};

// READ

async function loadStudents() {

  // Ignore older responses when a newer request has already started.
  const id = ++requestId;

  const url = base +
    "?page=" + currentPage + //start query
    "&limit=" + limit + // separate query
    "&search=" + encodeURIComponent(search) +
    "&sort=" + sort +
    "&order=" + order;

  let data;

  try {
    data = await api(url);
  } catch (error) {
    if (id === requestId) {
      throw error;
    }
    return;
  }

  if (id !== requestId) return;

  totalPages = data.totalPages;

  // Move back if deleting a record removes the last page.
  if (currentPage > Math.max(1, totalPages)) {
    currentPage = Math.max(1, totalPages);
    return loadStudents();
  }

  const students = data.students;

  const table = document.getElementById("studentTable");

  table.textContent = "";

  if (students.length === 0) {
    const cell = table.insertRow().insertCell();
    cell.colSpan = 20;
    cell.textContent = "No students found";
  }

  for (const s of students) {
    const row = table.insertRow();

    row.insertCell().textContent = s.id;

    // Photo

    const cell = row.insertCell();

    if (s.hasPhoto) {
      const img = document.createElement("img");

      img.src = base + "/" + s.id + "/photo";
      img.width = 50;
      img.height = 50;
      img.alt = "Student photo";
      img.loading = "lazy";
      img.className = "student-photo";

      img.onerror = function () {
        cell.textContent = "Photo unavailable";
      };

      cell.append(img);
    } else {
      cell.textContent = "No photo";
    }

    // Student fields

    const fields = [
      "name",
      "email",
      "phone",
      "emergencyPhone",
      "dob",
      "age",
      "gender",
      "bloodGroup",
      "address",
      "registrationNo",
      "department",
      "year",
      "skills",
      "accommodation",
      "transportRequired",
      "portfolio",
      "remarks",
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

    // Edit button

    const actions = row.insertCell();

    const edit = document.createElement("button");

    edit.textContent = "Edit";

    edit.onclick = function () {
      editStudent(s);
    };

    // Delete button

    const remove = document.createElement("button");

    remove.textContent = "Delete";

    remove.onclick = function () {
      deleteStudent(s.id);
    };

    actions.append(edit, remove);
  }

  updatePagination();
}

// Pagination
function updatePagination() {
  document.getElementById("pageInfo").textContent =
    "Page " + (totalPages === 0 ? 0 : currentPage) + " of " + totalPages;

  document.getElementById("prevBtn").disabled = currentPage <= 1;
  document.getElementById("nextBtn").disabled = currentPage >= totalPages;
}

async function reloadStudents() {
  try {
    await loadStudents();
  } catch (error) {
    message.textContent = error.message;
  }
}

document.getElementById("prevBtn").onclick = function () {
  if (currentPage > 1) {
    currentPage--;
    reloadStudents();
  }
};

document.getElementById("nextBtn").onclick = function () {
  if (currentPage < totalPages) {
    currentPage++;
    reloadStudents();
  }
};

// Search
document.getElementById("searchForm").onsubmit = function (event) {
  event.preventDefault();

  search = document.getElementById("searchInput").value.trim();
  currentPage = 1;

  reloadStudents();
};

// Sorting
function changeSort() {
  sort = document.getElementById("sortBy").value;
  order = document.getElementById("sortOrder").value;
  currentPage = 1;

  reloadStudents();
}

document.getElementById("sortBy").onchange = changeSort;
document.getElementById("sortOrder").onchange = changeSort;

// EDIT

function editStudent(s) {
  if (submitButton.disabled) {
    return;
  }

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

  ageFromDOB();

  syncTransport();

  submitButton.textContent = "Update";

  message.textContent = "";

  window.scrollTo(0, 0);
}

// DELETE

async function deleteStudent(id) {
  if (submitButton.disabled) {
    return;
  }

  if (!confirm("Delete this student?")) {
    return;
  }

  try {
    const result = await api(base + "/" + id, "DELETE");

    if (student?.id === id) {
      form.reset();
    }

    message.textContent = result.message;

    await loadStudents();
  } catch (error) {
    message.textContent = error.message;
  }
}

// RESET

form.onreset = function () {
  student = null;

  submitButton.textContent = "Register";

  document.getElementById("dob").setCustomValidity("");
  document.getElementById("photo").setCustomValidity("");

  const transport = document.getElementById("transportRequired");

  transport.disabled = true;
  transport.checked = false;

  message.textContent = "";
};

// Initial page load

syncTransport();

loadStudents().catch(function (error) {
  message.textContent = error.message;
});
