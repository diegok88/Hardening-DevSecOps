const express = require("express");
const initSqlJs = require("sql.js");
const fs = require("fs");

const DB_PATH = "/app/data/app.db";
const app = express();
app.use(express.json());

let db;

function persist() {
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

(async () => {
  const SQL = await initSqlJs();

  db = fs.existsSync(DB_PATH)
    ? new SQL.Database(fs.readFileSync(DB_PATH))
    : new SQL.Database();

  db.run(`CREATE TABLE IF NOT EXISTS registros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    criado_em TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  persist();

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", uid: process.getuid(), db: DB_PATH });
  });

  app.get("/api/registros", (req, res) => {
    res.json(query("SELECT * FROM registros ORDER BY id DESC"));
  });

  app.post("/api/registros", (req, res) => {
    db.run("INSERT INTO registros (titulo) VALUES (?)", [
      req.body.titulo || "registro de teste",
    ]);
    persist();
    res
      .status(201)
      .json(query("SELECT * FROM registros ORDER BY id DESC LIMIT 1")[0]);
  });

  app.listen(3000, () => console.log("API rodando na porta 3000"));
})();
