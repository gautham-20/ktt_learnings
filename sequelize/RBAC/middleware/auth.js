const jwt = require("jsonwebtoken");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}

// Authentication
function authenticate(req, res, next) {

  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Login required"
    });
  }

  const token = header.split(" ")[1];

  try {

    req.user = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    next();

  } catch (error) {

    res.status(401).json({
      message: "Invalid or expired token"
    });
  }
}

// Authorization
function authorize(...roles) {

  return function(req, res, next) {

    if (!req.user || !req.user.role) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    next();
  };
}

module.exports = { authenticate, authorize };