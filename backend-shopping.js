const router = require("express").Router();
const auth = require("../middleware/auth");
const { pool } = require("../db");

router.get("/", auth, async (req, res) => {
  const r = await pool.query(
    "SELECT * FROM shopping WHERE user_id=$1 ORDER BY created_at ASC",
    [req.user.id]
  );
  res.json(r.rows);
});

router.post("/", auth, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Nombre requerido" });
  const r = await pool.query(
    "INSERT INTO shopping (user_id, name) VALUES ($1,$2) RETURNING *",
    [req.user.id, name]
  );
  res.json(r.rows[0]);
});

router.post("/bulk", auth, async (req, res) => {
  const { items } = req.body; // array of names
  if (!items || !items.length) return res.status(400).json({ error: "Items requeridos" });
  const values = items.map((_, i) => `($1, $${i + 2})`).join(",");
  const params = [req.user.id, ...items];
  const r = await pool.query(
    `INSERT INTO shopping (user_id, name) VALUES ${values} RETURNING *`,
    params
  );
  res.json(r.rows);
});

router.patch("/:id", auth, async (req, res) => {
  const { checked } = req.body;
  const r = await pool.query(
    "UPDATE shopping SET checked=$1 WHERE id=$2 AND user_id=$3 RETURNING *",
    [checked, req.params.id, req.user.id]
  );
  res.json(r.rows[0]);
});

router.delete("/:id", auth, async (req, res) => {
  await pool.query("DELETE FROM shopping WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
  res.json({ ok: true });
});

router.delete("/", auth, async (req, res) => {
  await pool.query("DELETE FROM shopping WHERE user_id=$1 AND checked=TRUE", [req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
