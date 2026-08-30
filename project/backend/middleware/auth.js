const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "lms_super_secret_jwt_key_2026";

const protect = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, role, name, email }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, session expired or invalid token" });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: `Forbidden: requires one of [${roles.join(", ")}] roles` });
  }
  next();
};

module.exports = { protect, authorize };
