const router = require("express").Router();
const auth = require("../middleware/auth");
const { pool } = require("../db");

router.get("/", auth, async (req, res) => {
  const r = await pool.query(
    "SELECT * FROM recipes WHERE user_id=$1 ORDER BY created_at DESC",
    [req.user.id]
  );
  res.json(r.rows);
});

router.post("/", auth, async (req, res) => {
  const { name, emoji, time, difficulty, calories, ingredients, steps, tip } = req.body;
  const r = await pool.query(
    `INSERT INTO recipes (user_id, name, emoji, time, difficulty, calories, ingredients, steps, tip)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [req.user.id, name, emoji, time, difficulty, calories,
     JSON.stringify(ingredients), JSON.stringify(steps), tip]
  );
  res.json(r.rows[0]);
});

router.delete("/:id", auth, async (req, res) => {
  await pool.query(
    "DELETE FROM recipes WHERE id=$1 AND user_id=$2",
    [req.params.id, req.user.id]
  );
  res.json({ ok: true });
});

module.exports = router;
