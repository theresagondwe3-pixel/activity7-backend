const router = require("express").Router();
const pool = require("../db");

const STATUSES = ["Pending", "In progress", "Completed"];
const COLS = "id, title, category, description, status";

function parseId(value) {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n > 0 && n <= 2147483647 ? n : null;
}

function validate(body) {
  const b = body && typeof body === "object" ? body : {};
  const rules = [["title", "Title", 3, 80], ["category", "Category", 2, 40], ["description", "Description", 5, 300]];
  const out = {};
  for (const [key, label, min, max] of rules) {
    if (typeof b[key] !== "string") return { error: `${label} is required and must be text.` };
    const v = b[key].trim();
    if (v.length < min || v.length > max) return { error: `${label} must have ${min} to ${max} characters.` };
    out[key] = v;
  }
  if (typeof b.status !== "string" || !STATUSES.includes(b.status.trim())) {
    return { error: "Status must be Pending, In progress or Completed." };
  }
  out.status = b.status.trim();
  return { value: out };
}

const badId = (res) => res.status(400).json({ message: "Id must be a positive whole number." });
const notFound = (res) => res.status(404).json({ message: "Record not found." });

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(`SELECT ${COLS} FROM records ORDER BY id`);
    res.status(200).json(result.rows);
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badId(res);
    const result = await pool.query(`SELECT ${COLS} FROM records WHERE id = $1`, [id]);
    if (result.rowCount === 0) return notFound(res);
    res.status(200).json(result.rows[0]);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { error, value } = validate(req.body);
    if (error) return res.status(400).json({ message: error });
    const result = await pool.query(
      `INSERT INTO records (title, category, description, status) VALUES ($1, $2, $3, $4) RETURNING ${COLS}`,
      [value.title, value.category, value.description, value.status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badId(res);
    const { error, value } = validate(req.body);
    if (error) return res.status(400).json({ message: error });
    const result = await pool.query(
      `UPDATE records SET title = $1, category = $2, description = $3, status = $4 WHERE id = $5 RETURNING ${COLS}`,
      [value.title, value.category, value.description, value.status, id]
    );
    if (result.rowCount === 0) return notFound(res);
    res.status(200).json(result.rows[0]);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badId(res);
    const result = await pool.query("DELETE FROM records WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) return notFound(res);
    res.status(200).json({ message: "Record deleted." });
  } catch (err) { next(err); }
});

module.exports = router;
