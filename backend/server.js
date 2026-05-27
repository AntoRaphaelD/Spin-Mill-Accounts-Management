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
  let status = error.status || 500;
  if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
    status = 400;
  }
  if (error.name === "SequelizeForeignKeyConstraintError") {
    status = 400;
  }

  if (status >= 500) {
    console.error(error);
  }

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
    const addColumnIfMissing = async (table, column, definition) => {
      const [columns] = await connection.query(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
      if (columns.length === 0) {
        await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
      }
    };

    const [columns] = await connection.query("SHOW COLUMNS FROM `closing_stock` LIKE 'ledger_id'");
    if (columns.length === 0) {
      await connection.query("ALTER TABLE `closing_stock` ADD COLUMN `ledger_id` INT NULL AFTER `ledger_name`");
      await connection.query("CREATE INDEX `closing_stock_ledger_id` ON `closing_stock` (`ledger_id`)");
    }

    await addColumnIfMissing("ledger_groups", "acc_group_id", "INT NULL AFTER `acc_group_name`");
    await addColumnIfMissing("ledgers", "fax", "VARCHAR(50) NULL AFTER `phone`");
    await addColumnIfMissing("ledgers", "website", "VARCHAR(150) NULL AFTER `fax`");
    await addColumnIfMissing("ledgers", "account_no", "VARCHAR(100) NULL AFTER `website`");
    await addColumnIfMissing("ledgers", "contact_person", "VARCHAR(100) NULL AFTER `account_no`");
    await addColumnIfMissing("ledgers", "cell_no", "VARCHAR(50) NULL AFTER `contact_person`");
    await addColumnIfMissing("ledgers", "delivery_address", "TEXT NULL AFTER `cell_no`");
    await addColumnIfMissing("ledgers", "voucher_description", "VARCHAR(255) NULL AFTER `delivery_address`");
    await addColumnIfMissing("tds_masters", "hs_cess_percentage", "DECIMAL(5,2) NOT NULL DEFAULT 0 AFTER `cess_percentage`");
    await addColumnIfMissing("reverse_charge_masters", "code", "INT NULL AFTER `purchase_type`");
    await addColumnIfMissing("reverse_charge_masters", "assess_value_formula", "VARCHAR(255) NULL AFTER `code`");
    await addColumnIfMissing("reverse_charge_masters", "round_off_formula", "VARCHAR(255) NULL AFTER `assess_value_formula`");
    await addColumnIfMissing("reverse_charge_masters", "round_off_ledger_id", "INT NULL AFTER `round_off_formula`");
    await addColumnIfMissing("reverse_charge_masters", "lorry_freight_formula", "VARCHAR(255) NULL AFTER `round_off_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "lorry_freight_ledger_id", "INT NULL AFTER `lorry_freight_formula`");
    await addColumnIfMissing("reverse_charge_masters", "sgst_formula", "VARCHAR(255) NULL AFTER `lorry_freight_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "cgst_formula", "VARCHAR(255) NULL AFTER `sgst_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "igst_formula", "VARCHAR(255) NULL AFTER `cgst_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "credit_sgst_ledger_id", "INT NULL AFTER `igst_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "credit_cgst_ledger_id", "INT NULL AFTER `credit_sgst_ledger_id`");
    await addColumnIfMissing("reverse_charge_masters", "credit_igst_ledger_id", "INT NULL AFTER `credit_cgst_ledger_id`");
    await connection.query(
      "ALTER TABLE `vouchers` MODIFY COLUMN `voucher_type` ENUM('JV','PROVISION','PAYMENT_CASH','PAYMENT_BANK','RECEIPT_CASH','RECEIPT_BANK','CONTRA','DEBIT_NOTE','CREDIT_NOTE') NOT NULL"
    );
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
