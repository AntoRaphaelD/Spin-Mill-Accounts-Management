require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const apiRoutes = require("./routes/apiRoutes");
const { sequelize } = require("./model");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "KR Exports Accounts API" });
});

app.use("/api", apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || "Something went wrong",
    details: process.env.NODE_ENV === "production" ? undefined : error.errors,
  });
});

const ensureDatabase = async () => {
  if ((process.env.DB_DIALECT || "mysql") !== "mysql") return;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });

  const databaseName = process.env.DB_NAME || "kr_exports_accounts";
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
};

const ensureSchemaPatches = async () => {
  if ((process.env.DB_DIALECT || "mysql") !== "mysql") return;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "kr_exports_accounts",
  });

  try {
    const [columns] = await connection.query("SHOW COLUMNS FROM `closing_stock` LIKE 'ledger_id'");
    if (columns.length === 0) {
      await connection.query("ALTER TABLE `closing_stock` ADD COLUMN `ledger_id` INT NULL AFTER `ledger_name`");
      await connection.query("CREATE INDEX `closing_stock_ledger_id` ON `closing_stock` (`ledger_id`)");
    }
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") throw error;
  } finally {
    await connection.end();
  }
};

const start = async () => {
  await ensureDatabase();
  await ensureSchemaPatches();
  await sequelize.authenticate();
  if (process.env.DB_SYNC === "true") {
    await sequelize.sync({ alter: process.env.DB_ALTER === "true" });
  }
  app.listen(PORT, () => {
    console.log(`KR Exports Accounts API running on http://localhost:${PORT}`);
  });
};

start().catch((error) => {
  console.error("Unable to start server", error);
  process.exit(1);
});
