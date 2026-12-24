// 1. IMPORT PACKAGES

const express = require("express");
const multer = require("multer");
const sharp = require("sharp");
const { literal, Op } = require("sequelize");
const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");
const Student = require("../models/student");

const router = express.Router();

// 2. MULTER CONFIGURATION

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 + 1,
    files: 1,
    fields: 40,
  },
});

// 3. COMMON VALIDATION FUNCTIONS

function fail(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

// Text normalization

function text(value) {
  if (value == null) {
    return "";
  }

  if (typeof value !== "string") {
    fail("Invalid input value");
  }

  return value.trim();
}

function upper(value) {
  return text(value).toUpperCase();
}

// Photo validation

async function validatePhoto(file) {
  if (!file.buffer.length || file.buffer.length > 100 * 1024) {
    fail("Photo must not exceed 100 KB and must not be empty");
  }

  try {
    const image = sharp(file.buffer, {
      limitInputPixels: 25000000,
    });

    const info = await image.metadata();

    if (info.format !== "jpeg" || info.width !== 400 || info.height !== 400) {
      fail("Upload a 400 x 400 JPEG photo");
    }

    await image.raw().toBuffer();

    return file.buffer;
  } catch (error) {
    if (error.status === 400) { // bad request
      throw error;
    }

    fail("Select a valid 400 x 400 JPEG photo");
  }
}

// Age calculation

function ageFromDOB(dob) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dob)) {
    return NaN;
  }

  const [year, month, day] = dob.split("-").map(Number);

  const birth = new Date(Date.UTC(year, month - 1, day));

  if (
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day
  ) {
    return NaN;
  }

  const today = new Date();

  let age = today.getUTCFullYear() - year;
  const monthDiff = today.getUTCMonth() - (month - 1);

  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < day)) {
    age--;
  }

  return age;
}

// Student ID validation

function validateId(id) {
  const number = Number(id);

  if (
    !/^[0-9]+$/.test(id) ||
    !Number.isInteger(number) ||
    number < 1 ||
    number > 2147483647
  ) {
    fail("Invalid student ID");
  }

  return number;
}

// 4. STUDENT DATA VALIDATION

function studentValues(body = {}) {
  const name = text(body.name).replace(/ +/g, " ");
  const email = text(body.email).toLowerCase();
  const phone = text(body.phone);
  const emergencyPhone = text(body.emergencyPhone);
  const dob = text(body.dob);
  const gender = upper(body.gender);
  const bloodGroup = upper(body.bloodGroup);
  const address = upper(body.address);
  const registrationNo = upper(body.registrationNo);
  const department = upper(body.department);
  const year = text(body.year);
  const accommodation = upper(body.accommodation);
  const portfolio = text(body.portfolio);
  const remarks = upper(body.remarks);

  const skills = [].concat(body.skills || []).map(upper);

  // Name
  if (
    name.length < 2 ||
    name.length > 50 ||
    !/^[A-Za-z]+( [A-Za-z]+)*$/.test(name)
  ) {
    fail("Enter a valid name");
  }

  // Email
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("Enter a valid email");
  }

  // Phone
  if (!/^[0-9]{10}$/.test(phone)) {
    fail("Phone must contain 10 digits");
  }

  // Emergency contact
  if (!/^[0-9]{10}$/.test(emergencyPhone)) {
    fail("Emergency contact must contain 10 digits");
  }

  // DOB and age
  const age = ageFromDOB(dob);

  if (isNaN(age) || age < 15 || age > 90) {
    fail("Age must be between 15 and 90");
  }

  // Gender
  if (!["MALE", "FEMALE", "OTHER"].includes(gender)) {
    fail("Invalid gender");
  }

  // Blood group
  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  if (bloodGroup && !bloodGroups.includes(bloodGroup)) {
    fail("Invalid blood group");
  }

  // Address
  if (!address || address.length > 500) {
    fail("Enter a valid address");
  }

  // Registration number
  if (
    registrationNo.length > 30 ||
    !/^[A-Z0-9/-]+$/.test(registrationNo) ||
    !/[A-Z0-9]/.test(registrationNo)
  ) {
    fail("Invalid registration number");
  }

  // Department
  const departments = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "OTHER"];

  if (!departments.includes(department)) {
    fail("Invalid department");
  }

  // Academic year
  if (!/^[1-4]$/.test(year)) {
    fail("Invalid academic year");
  }

  // Skills
  const allowedSkills = [
    "HTML",
    "CSS",
    "JAVASCRIPT",
    "SQL",
    "NODE.JS",
    "PYTHON",
  ];

  if (
    skills.some((skill) => !allowedSkills.includes(skill)) ||
    new Set(skills).size !== skills.length
  ) {
    fail("Invalid skills");
  }

  // Accommodation
  if (!["HOSTEL", "DAY SCHOLAR"].includes(accommodation)) {
    fail("Invalid accommodation");
  }

  // Transport
  const transport = body.transportRequired;

  if (
    transport !== undefined &&
    ![true, false, "true", "false"].includes(transport)
  ) {
    fail("Invalid transport selection");
  }

  const transportRequired = transport === true || transport === "true";

  if (accommodation === "HOSTEL" && transportRequired) {
    fail("Hostel students cannot select transport");
  }

  // Portfolio
  if (portfolio) {
    if (portfolio.length > 2048 || /\s/.test(portfolio)) {
      fail("Invalid portfolio URL");
    }

    let url;

    try {
      url = new URL(portfolio);
    } catch {
      fail("Invalid portfolio URL");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      fail("Portfolio must use HTTP or HTTPS");
    }
  }

  // Remarks
  if (remarks.length > 500) {
    fail("Remarks cannot exceed 500 characters");
  }

  // Return validated values
  return {
    name: name.toUpperCase(),
    email,
    phone,
    emergencyPhone,
    dob,
    age,
    gender,
    bloodGroup: bloodGroup || null,
    address,
    registrationNo,
    department,
    year: Number(year),
    skills,
    accommodation,
    transportRequired,
    portfolio: portfolio || null,
    remarks: remarks || null,
  };
}

// 5. COMMON EXPORT FUNCTIONS

const columns = [
  { header: "ID", key: "id" },
  { header: "Name", key: "name" },
  { header: "Email", key: "email" },
  { header: "Phone", key: "phone" },
  { header: "Emergency Contact", key: "emergencyPhone" },
  { header: "DOB", key: "dob" },
  { header: "Age", key: "age" },
  { header: "Gender", key: "gender" },
  { header: "Blood Group", key: "bloodGroup" },
  { header: "Address", key: "address" },
  { header: "Registration No", key: "registrationNo" },
  { header: "Department", key: "department" },
  { header: "Year", key: "year" },
  { header: "Skills", key: "skills" },
  { header: "Accommodation", key: "accommodation" },
  { header: "Transport", key: "transportRequired" },
  { header: "Portfolio", key: "portfolio" },
  { header: "Remarks", key: "remarks" },
];

// Fetch student records for export

async function exportStudents() {
  return await Student.findAll({
    attributes: {
      exclude: ["photo"],
    },
    order: [["id", "ASC"]],
    raw: true,
  });
}

// Format export values

function exportValue(value) {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "boolean") {
    return value ? "YES" : "NO";
  }

  return value ?? "";
}

// 6. EXCEL EXPORT

router.get("/export/excel", async (req, res) => {
  const students = await exportStudents();

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Students");

  sheet.columns = columns.map((column) => ({
    ...column,
    width: 22,
  }));

  for (const student of students) {
    const row = columns.map((column) => exportValue(student[column.key]));

    sheet.addRow(row);
  }

  sheet.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );

  res.setHeader("Content-Disposition", 'attachment; filename="students.xlsx"');

  res.send(Buffer.from(buffer));
});

// 7. PDF EXPORT

router.get("/export/pdf", async (req, res) => {
  const students = await exportStudents();

  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
  });

  res.setHeader("Content-Type", "application/pdf");

  res.setHeader("Content-Disposition", 'attachment; filename="students.pdf"');

  doc.on("error", (error) => res.destroy(error));

  doc.pipe(res);

  doc.fontSize(20).text("Student Registration Report", { align: "center" });

  doc.moveDown();

  if (!students.length) {
    doc.fontSize(12).text("No student records found");
  }

  for (let i = 0; i < students.length; i++) {
    if (i > 0) {
      doc.addPage();
    }

    const student = students[i];

    doc.fontSize(16).text("Student: " + student.name);

    doc.moveDown();

    doc.fontSize(11);

    for (const column of columns) {
      const value = exportValue(student[column.key]);

      doc.text(column.header + ": " + value);
    }
  }

  doc.end();
});

// 8. CREATE STUDENT

router.post("/", upload.single("photo"), async (req, res) => {
  const values = studentValues(req.body);

  if (req.file) {
    values.photo = await validatePhoto(req.file);
  }

  const student = await Student.create(values);

  res.status(201).json({
    id: student.id,
    message: "Student registered",
  });
});

// 9. READ STUDENTS

router.get("/", async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    fail("Invalid pagination values");
  }

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    fail("Invalid page number");
  }

  // Search by name
  const search = text(req.query.search);

  if (search.length > 100) {
    fail("Search must not exceed 100 characters");
  }

  const where = {};

  if (search) {
    // Escape LIKE wildcards so the search matches literal text.
    const keyword = search.replace(/[\\%_]/g, "\\$&");

    where.name = {
      [Op.iLike]: "%" + keyword + "%",
    };
  }

  // Sorting
  const sort = req.query.sort || "id";
  const direction = String(req.query.order || "ASC").toUpperCase();

  const allowedSorts = ["id", "name", "age", "department", "year"];

  if (!allowedSorts.includes(sort) || !["ASC", "DESC"].includes(direction)) {
    fail("Invalid sorting options");
  }

  // ID breaks ties when multiple students have the same name, age, etc.
  const order = [[sort, direction]];

  if (sort !== "id") {
    order.push(["id", "ASC"]);
  }

  const { count, rows } = await Student.findAndCountAll({
    where,
    attributes: {
      exclude: ["photo"],
      include: [[literal('"photo" IS NOT NULL'), "hasPhoto"]],
    },
    order,
    limit,
    offset,
    raw: true,
  });

  res.json({
    students: rows,
    totalStudents: count,
    currentPage: page,
    totalPages: Math.ceil(count / limit),
  });
});

// 10. READ PHOTO

router.get("/:id/photo", async (req, res) => {
  const id = validateId(req.params.id);

  const student = await Student.findByPk(id, {
    attributes: ["photo"],
  });

  if (!student?.photo) {  // it returns undefined instead of throwing an error
    return res.status(404).json({
      message: "Photo not found",
    });
  }

  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");

  res.type("image/jpeg").send(student.photo);
});

// 11. UPDATE STUDENT

router.put("/:id", upload.single("photo"), async (req, res) => {
  const id = validateId(req.params.id);

  const student = await Student.findByPk(id, {
    attributes: ["id"],
  });

  if (!student) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  const values = studentValues(req.body);

  if (req.file) {
    values.photo = await validatePhoto(req.file);
  }

  await student.update(values);

  res.json({
    message: "Student updated",
  });
});

// 12. DELETE STUDENT

router.delete("/:id", async (req, res) => {
  const id = validateId(req.params.id);

  const count = await Student.destroy({
    where: { id },
  });

  if (!count) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  res.json({
    message: "Student deleted",
  });
});

// 13. EXPORT ROUTER

module.exports = router;
