const express = require("express");
const multer = require("multer");  //middleware that handle form data and file uploads 
const sharp = require("sharp"); //process and compress the images
const { literal } = require("sequelize");
const Student = require("../models/student");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(), //RAM req.file.buffer
  limits: {
    fileSize: 5 * 1024 * 1024, // 
    files: 1, //file per request
    fields: 40,
  },
});

// Compress and convert image to JPEG
async function compressPhoto(file) {
  try {
    return await sharp(file.buffer, { limitInputPixels: 25000000 }) //25million pixels
      .rotate()
      .resize(400, 400, { fit: "cover" })
      .jpeg({ quality: 80 })
      .toBuffer();
  } catch {
    const error = new Error("Select a valid, supported image");
    error.status = 400;
    throw error;
  }
}

// Convert form values to database values
function studentValues(body = {}) {
  const upper = (value) =>
    String(value ?? "").trim().toUpperCase() || null;

  return {
    name: upper(body.name),
    email: String(body.email ?? "").trim().toLowerCase() || null,
    phone: upper(body.phone),
    emergencyPhone: upper(body.emergencyPhone),
    dob: body.dob || null,
    age: body.age || null,
    gender: upper(body.gender),
    bloodGroup: upper(body.bloodGroup),
    address: upper(body.address),
    registrationNo: upper(body.registrationNo),
    department: upper(body.department),
    year: body.year || null,
    skills: [].concat(body.skills || []).map(upper),
    accommodation: upper(body.accommodation),
    transportRequired:
      upper(body.accommodation) === "DAY SCHOLAR" &&
      (body.transportRequired === "true" ||
        body.transportRequired === true), // (! ->  && -> ||)  precedence
    portfolio: String(body.portfolio ?? "").trim() || null,
    remarks: upper(body.remarks),
  };
}

// CREATE
router.post("/", upload.single("photo"), async (req, res) => {
  const values = studentValues(req.body);

  if (req.file) {
    values.photo = await compressPhoto(req.file);
  }

  const student = await Student.create(values);

  res.status(201).json({
    id: student.id,
    message: "Student registered",
  });
});

// READ
router.get("/", async (req, res) => {
  const students = await Student.findAll({
    attributes: {
      exclude: ["photo"],
      include: [[literal('"photo" IS NOT NULL'), "hasPhoto"]],
    },
    order: [["id", "ASC"]],
    raw: true,
  });

  res.json(students);
});

// READ PHOTO
router.get("/:id/photo", async (req, res) => {
  const student = await Student.findByPk(req.params.id, {
    attributes: ["photo"],
  });

  if (!student?.photo) {
    return res.status(404).json({
      message: "Photo not found",
    });
  }

  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  res.type("jpeg").send(student.photo);
});

// UPDATE
router.put("/:id", upload.single("photo"), async (req, res) => {
  const student = await Student.findByPk(req.params.id, {
    attributes: ["id"],
  });

  if (!student) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  const values = studentValues(req.body);

  // Preserve the old photo if no new photo is selected
  if (req.file) {
    values.photo = await compressPhoto(req.file);
  }

  await student.update(values);

  res.json({
    message: "Student updated",
  });
});

// DELETE
router.delete("/:id", async (req, res) => {
  const count = await Student.destroy({
    where: {
      id: req.params.id,
    },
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

module.exports = router;