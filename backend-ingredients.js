const router = require("express").Router();
const auth = require("../middleware/auth");
const { pool } = require("../db");

router.get("/", auth, async (req, res) => {
  const r = await pool.query(
    "SELECT * FROM ingredients WHERE user_id=$1 ORDER BY created_at DESC",
    [req.user.id]
  );
  res.json(r.rows);
});

router.post("/", auth, async (req, res) => {
  const { name, category } = req.body;
  if (!name) return res.status(400).json({ error: "Nombre requerido" });
  const r = await pool.query(
    "INSERT INTO ingredients (user_id, name, category) VALUES ($1,$2,$3) RETURNING *",
    [req.user.id, name, category || "Otro"]
  );
  res.json(r.rows[0]);
});

router.delete("/:id", auth, async (req, res) => {
  await pool.query(
    "DELETE FROM ingredients WHERE id=$1 AND user_id=$2",
    [req.params.id, req.user.id]
  );
  res.json({ ok: true });
});

module.exports = router;
