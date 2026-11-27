const jwt = require("jsonwebtoken");

function readToken(req) {
  return req.cookies?.token;
}

async function authAdmin(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "You don't have access to perform this action." });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function userStatus(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) return res.status(401).json({ message: "Not authenticated" });
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Guest checkout is public, but if a valid login cookie is present,
// we use it only to clear that same user's server-side cart after success.
function optionalUserStatus(req, res, next) {
  try {
    const token = readToken(req);
    req.user = token ? jwt.verify(token, process.env.JWT_SECRET) : null;
    next();
  } catch {
    req.user = null;
    next();
  }
}

module.exports = { authAdmin, userStatus, optionalUserStatus };
