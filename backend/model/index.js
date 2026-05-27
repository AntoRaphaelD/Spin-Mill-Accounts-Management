const { Sequelize, DataTypes } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "kr_exports_accounts",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    dialect: process.env.DB_DIALECT || "mysql",
    logging: process.env.DB_LOGGING === "true" ? console.log : false,
    define: {
      underscored: true,
      timestamps: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    },
  }
);

const money = {
  type: DataTypes.DECIMAL(15, 2),
  allowNull: false,
  defaultValue: 0,
  validate: { min: 0 },
};

const nullableMoney = {
  type: DataTypes.DECIMAL(15, 2),
  allowNull: true,
  defaultValue: 0,
  validate: { min: 0 },
};

const auditFields = {
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
};

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "user",
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "users",
    indexes: [{ fields: ["email"] }],
  }
);

const BsMainGroup = sequelize.define(
  "BsMainGroup",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    under_main_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "bs_main_groups", key: "id" },
    },
    ...auditFields,
  },
  {
    tableName: "bs_main_groups",
    indexes: [
      { fields: ["code"], unique: true },
      { fields: ["under_main_group_id"] },
    ],
  }
);

const LedgerGroup = sequelize.define(
  "LedgerGroup",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    group_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    acc_group_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    acc_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "bs_main_groups", key: "id" },
    },
    sl_no: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    if_negative_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "bs_main_groups", key: "id" },
    },
    default_side: {
      type: DataTypes.ENUM("Credit", "Debit"),
      allowNull: false,
      defaultValue: "Debit",
    },
    ...auditFields,
  },
  {
    tableName: "ledger_groups",
    indexes: [
      { fields: ["code"], unique: true },
      { fields: ["acc_group_id"] },
      { fields: ["if_negative_group_id"] },
    ],
  }
);

const SubGroup = sequelize.define(
  "SubGroup",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    group_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledger_groups", key: "id" },
    },
    main_group_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "bs_main_groups", key: "id" },
    },
    ledger_type: {
      type: DataTypes.ENUM("GENERAL LEDGER", "SUB LEDGER"),
      allowNull: false,
      defaultValue: "GENERAL LEDGER",
    },
    ...auditFields,
  },
  {
    tableName: "sub_groups",
    indexes: [
      { fields: ["group_id"] },
      { fields: ["main_group_id"] },
      { fields: ["name"] },
    ],
  }
);

const Ledger = sequelize.define(
  "Ledger",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ledger_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    ledger_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    sub_group_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "sub_groups", key: "id" },
    },
    place: DataTypes.STRING(100),
    address: DataTypes.TEXT,
    state: DataTypes.STRING(50),
    tin_no: DataTypes.STRING(50),
    cst_no: DataTypes.STRING(50),
    pan_no: DataTypes.STRING(50),
    gst_no: DataTypes.STRING(50),
    phone: DataTypes.STRING(50),
    fax: DataTypes.STRING(50),
    website: DataTypes.STRING(150),
    account_no: DataTypes.STRING(100),
    contact_person: DataTypes.STRING(100),
    cell_no: DataTypes.STRING(50),
    delivery_address: DataTypes.TEXT,
    voucher_description: DataTypes.STRING(255),
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: { isEmail: true },
    },
    opening_debit: money,
    opening_credit: money,
    ...auditFields,
  },
  {
    tableName: "ledgers",
    indexes: [
      { fields: ["ledger_code"], unique: true },
      { fields: ["ledger_name"] },
      { fields: ["sub_group_id"] },
      { fields: ["gst_no"] },
      { fields: ["pan_no"] },
    ],
  }
);

const Voucher = sequelize.define(
  "Voucher",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    voucher_no: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    voucher_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    voucher_type: {
      type: DataTypes.ENUM(
        "JV",
        "PROVISION",
        "PAYMENT_CASH",
        "PAYMENT_BANK",
        "RECEIPT_CASH",
        "RECEIPT_BANK",
        "CONTRA",
        "DEBIT_NOTE",
        "CREDIT_NOTE"
      ),
      allowNull: false,
    },
    bill_no: DataTypes.STRING(50),
    bill_date: DataTypes.DATEONLY,
    cheque_no: DataTypes.STRING(50),
    cheque_date: DataTypes.DATEONLY,
    narration: DataTypes.TEXT,
    total_amount: money,
    status: {
      type: DataTypes.ENUM("Active", "Cancelled"),
      allowNull: false,
      defaultValue: "Active",
    },
    ...auditFields,
  },
  {
    modelName: "Voucher",
    tableName: "vouchers",
    indexes: [
      { fields: ["voucher_no", "voucher_type"], unique: true },
      { fields: ["voucher_date"] },
      { fields: ["voucher_type"] },
      { fields: ["status"] },
    ],
  }
);

const VoucherItem = sequelize.define(
  "VoucherItem",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    voucher_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "vouchers", key: "id" },
    },
    ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    debit: money,
    credit: money,
    line_narration: DataTypes.TEXT,
    is_tax_line: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    ...auditFields,
  },
  {
    tableName: "voucher_items",
    indexes: [
      { fields: ["voucher_id"] },
      { fields: ["ledger_id"] },
      { fields: ["ledger_id", "voucher_id"] },
    ],
    validate: {
      debitOrCreditOnly() {
        const debit = Number(this.debit || 0);
        const credit = Number(this.credit || 0);

        if (debit === 0 && credit === 0) {
          throw new Error("Voucher item must have either debit or credit.");
        }

        if (debit > 0 && credit > 0) {
          throw new Error("Voucher item cannot have both debit and credit.");
        }
      },
    },
  }
);

const BillWiseDetail = sequelize.define(
  "BillWiseDetail",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    bill_no: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    bill_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    debit: money,
    credit: money,
    remarks: DataTypes.STRING(255),
    ...auditFields,
  },
  {
    tableName: "bill_wise_details",
    indexes: [
      { fields: ["ledger_id"] },
      { fields: ["bill_no"] },
      { fields: ["bill_date"] },
    ],
  }
);

const TdsMaster = sequelize.define(
  "TdsMaster",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    tds_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    tds_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    sc_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    cess_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    hs_cess_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    account_head_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    section_code: DataTypes.STRING(20),
    ...auditFields,
  },
  {
    tableName: "tds_masters",
    indexes: [
      { fields: ["tds_name"] },
      { fields: ["account_head_id"] },
      { fields: ["section_code"] },
    ],
  }
);

const StTypeMaster = sequelize.define(
  "StTypeMaster",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    st_type_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    tax_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    sc_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    cess_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    hs_cess_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    account_head_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    section_code: DataTypes.STRING(20),
    ...auditFields,
  },
  {
    tableName: "st_type_masters",
    indexes: [
      { fields: ["code"], unique: true },
      { fields: ["st_type_name"] },
      { fields: ["account_head_id"] },
    ],
  }
);

const ProfitLossSetting = sequelize.define(
  "ProfitLossSetting",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    description: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    sl_no_1: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    sl_no: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    ...auditFields,
  },
  {
    tableName: "profit_loss_settings",
    indexes: [
      { fields: ["description"] },
      { fields: ["ledger_id"] },
      { fields: ["sl_no_1"] },
      { fields: ["sl_no"] },
    ],
  }
);

const ReverseChargeMaster = sequelize.define(
  "ReverseChargeMaster",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    purchase_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    code: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: true,
    },
    assess_value_formula: DataTypes.STRING(255),
    round_off_formula: DataTypes.STRING(255),
    round_off_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    lorry_freight_formula: DataTypes.STRING(255),
    lorry_freight_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    sgst_formula: DataTypes.STRING(255),
    sgst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    cgst_formula: DataTypes.STRING(255),
    cgst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    igst_formula: DataTypes.STRING(255),
    igst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    credit_sgst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    credit_cgst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    credit_igst_ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    ...auditFields,
  },
  {
    tableName: "reverse_charge_masters",
    indexes: [
      { fields: ["purchase_type"] },
      { fields: ["code"], unique: true },
      { fields: ["round_off_ledger_id"] },
      { fields: ["lorry_freight_ledger_id"] },
      { fields: ["sgst_ledger_id"] },
      { fields: ["cgst_ledger_id"] },
      { fields: ["igst_ledger_id"] },
      { fields: ["credit_sgst_ledger_id"] },
      { fields: ["credit_cgst_ledger_id"] },
      { fields: ["credit_igst_ledger_id"] },
    ],
  }
);

const SalesTaxForm = sequelize.define(
  "SalesTaxForm",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    form_type: {
      type: DataTypes.ENUM("C", "F", "H", "E1", "C_PURCHASE"),
      allowNull: false,
    },
    ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "ledgers", key: "id" },
    },
    form_no: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    amount: money,
    received_date: DataTypes.DATEONLY,
    from_date: DataTypes.DATEONLY,
    to_date: DataTypes.DATEONLY,
    ...auditFields,
  },
  {
    tableName: "sales_tax_forms",
    indexes: [
      { fields: ["form_type"] },
      { fields: ["ledger_id"] },
      { fields: ["form_no"] },
      { fields: ["received_date"] },
    ],
  }
);

const ClosingStock = sequelize.define(
  "ClosingStock",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ledger_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    ledger_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "ledgers", key: "id" },
    },
    stock_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    debit_val: nullableMoney,
    credit_val: nullableMoney,
    ...auditFields,
  },
  {
    tableName: "closing_stock",
    indexes: [
      { fields: ["ledger_id"] },
      { fields: ["ledger_name"] },
      { fields: ["stock_date"] },
    ],
  }
);

Voucher.assertBalancedItems = (items = []) => {
  if (!Array.isArray(items) || items.length < 2) {
    throw new Error("A voucher must have at least two accounting lines.");
  }

  const totals = items.reduce(
    (sum, item) => {
      sum.debit += Number(item.debit || 0);
      sum.credit += Number(item.credit || 0);
      return sum;
    },
    { debit: 0, credit: 0 }
  );

  if (totals.debit <= 0 || totals.credit <= 0) {
    throw new Error("A voucher must contain both debit and credit amounts.");
  }

  if (Math.round(totals.debit * 100) !== Math.round(totals.credit * 100)) {
    throw new Error("Voucher debit total must equal credit total.");
  }

  return totals;
};

Voucher.prototype.validateBalancedItems = async function validateBalancedItems(options = {}) {
  const items = await VoucherItem.findAll({
    where: { voucher_id: this.id },
    transaction: options.transaction,
  });

  return Voucher.assertBalancedItems(items);
};

Voucher.createWithItems = async (voucherData, itemRows, options = {}) => {
  const saveVoucher = async (transaction) => {
    const totals = Voucher.assertBalancedItems(itemRows);
    const voucher = await Voucher.create(
      {
        ...voucherData,
        total_amount: voucherData.total_amount ?? totals.debit,
      },
      { transaction }
    );

    const items = await VoucherItem.bulkCreate(
      itemRows.map((item) => ({ ...item, voucher_id: voucher.id })),
      { transaction, validate: true }
    );

    return { voucher, items };
  };

  if (options.transaction) {
    return saveVoucher(options.transaction);
  }

  return sequelize.transaction(saveVoucher);
};

BsMainGroup.belongsTo(BsMainGroup, {
  as: "parentMainGroup",
  foreignKey: "under_main_group_id",
});
BsMainGroup.hasMany(BsMainGroup, {
  as: "childMainGroups",
  foreignKey: "under_main_group_id",
});

LedgerGroup.belongsTo(BsMainGroup, {
  as: "negativeMainGroup",
  foreignKey: "if_negative_group_id",
});
LedgerGroup.belongsTo(BsMainGroup, {
  as: "accountMainGroup",
  foreignKey: "acc_group_id",
});
BsMainGroup.hasMany(LedgerGroup, {
  as: "negativeLedgerGroups",
  foreignKey: "if_negative_group_id",
});
BsMainGroup.hasMany(LedgerGroup, {
  as: "accountLedgerGroups",
  foreignKey: "acc_group_id",
});

SubGroup.belongsTo(LedgerGroup, { as: "ledgerGroup", foreignKey: "group_id" });
LedgerGroup.hasMany(SubGroup, { as: "subGroups", foreignKey: "group_id" });

SubGroup.belongsTo(BsMainGroup, { as: "mainGroup", foreignKey: "main_group_id" });
BsMainGroup.hasMany(SubGroup, { as: "subGroups", foreignKey: "main_group_id" });

Ledger.belongsTo(SubGroup, { as: "subGroup", foreignKey: "sub_group_id" });
SubGroup.hasMany(Ledger, { as: "ledgers", foreignKey: "sub_group_id" });

Voucher.hasMany(VoucherItem, {
  as: "items",
  foreignKey: "voucher_id",
  onDelete: "RESTRICT",
});
VoucherItem.belongsTo(Voucher, { as: "voucher", foreignKey: "voucher_id" });

Ledger.hasMany(VoucherItem, { as: "voucherItems", foreignKey: "ledger_id" });
VoucherItem.belongsTo(Ledger, { as: "ledger", foreignKey: "ledger_id" });

Ledger.hasMany(BillWiseDetail, { as: "billWiseDetails", foreignKey: "ledger_id" });
BillWiseDetail.belongsTo(Ledger, { as: "ledger", foreignKey: "ledger_id" });

Ledger.hasMany(TdsMaster, { as: "tdsMasters", foreignKey: "account_head_id" });
TdsMaster.belongsTo(Ledger, { as: "accountHead", foreignKey: "account_head_id" });

Ledger.hasMany(StTypeMaster, { as: "stTypeMasters", foreignKey: "account_head_id" });
StTypeMaster.belongsTo(Ledger, { as: "accountHead", foreignKey: "account_head_id" });

Ledger.hasMany(ProfitLossSetting, { as: "profitLossSettings", foreignKey: "ledger_id" });
ProfitLossSetting.belongsTo(Ledger, { as: "ledger", foreignKey: "ledger_id" });

ReverseChargeMaster.belongsTo(Ledger, { as: "sgstLedger", foreignKey: "sgst_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "cgstLedger", foreignKey: "cgst_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "igstLedger", foreignKey: "igst_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "roundOffLedger", foreignKey: "round_off_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "lorryFreightLedger", foreignKey: "lorry_freight_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "creditSgstLedger", foreignKey: "credit_sgst_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "creditCgstLedger", foreignKey: "credit_cgst_ledger_id" });
ReverseChargeMaster.belongsTo(Ledger, { as: "creditIgstLedger", foreignKey: "credit_igst_ledger_id" });
Ledger.hasMany(ReverseChargeMaster, {
  as: "sgstReverseChargeMasters",
  foreignKey: "sgst_ledger_id",
});
Ledger.hasMany(ReverseChargeMaster, {
  as: "cgstReverseChargeMasters",
  foreignKey: "cgst_ledger_id",
});
Ledger.hasMany(ReverseChargeMaster, {
  as: "igstReverseChargeMasters",
  foreignKey: "igst_ledger_id",
});

Ledger.hasMany(SalesTaxForm, { as: "salesTaxForms", foreignKey: "ledger_id" });
SalesTaxForm.belongsTo(Ledger, { as: "ledger", foreignKey: "ledger_id" });

Ledger.hasMany(ClosingStock, { as: "closingStockRows", foreignKey: "ledger_id" });
ClosingStock.belongsTo(Ledger, { as: "ledger", foreignKey: "ledger_id" });

const auditedModels = [
  BsMainGroup,
  LedgerGroup,
  SubGroup,
  Ledger,
  Voucher,
  VoucherItem,
  BillWiseDetail,
  TdsMaster,
  StTypeMaster,
  ProfitLossSetting,
  ReverseChargeMaster,
  SalesTaxForm,
  ClosingStock,
];

auditedModels.forEach((model) => {
  model.belongsTo(User, { as: "creator", foreignKey: "created_by" });
  User.hasMany(model, { as: `${model.name}CreatedRecords`, foreignKey: "created_by" });
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  BsMainGroup,
  LedgerGroup,
  SubGroup,
  Ledger,
  Voucher,
  VoucherItem,
  BillWiseDetail,
  TdsMaster,
  StTypeMaster,
  ProfitLossSetting,
  ReverseChargeMaster,
  SalesTaxForm,
  ClosingStock,
};
