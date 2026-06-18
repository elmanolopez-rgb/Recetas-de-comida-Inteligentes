const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "supersecret";

module.exports = function (req, res, next) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ error: "No autorizado" });
  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
};
