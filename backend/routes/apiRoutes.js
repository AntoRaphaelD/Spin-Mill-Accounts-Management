const express = require("express");
const {
  BsMainGroup,
  LedgerGroup,
  SubGroup,
  Ledger,
  BillWiseDetail,
  TdsMaster,
  StTypeMaster,
  ProfitLossSetting,
  ReverseChargeMaster,
  SalesTaxForm,
  ClosingStock,
} = require("../model");
const { createCrudController } = require("../controllers/crudController");
const voucherController = require("../controllers/voucherController");
const dashboardController = require("../controllers/dashboardController");

const router = express.Router();

const subGroupInclude = [
  { model: LedgerGroup, as: "ledgerGroup" },
  { model: BsMainGroup, as: "mainGroup" },
];

const ledgerInclude = [
  {
    model: SubGroup,
    as: "subGroup",
    include: subGroupInclude,
  },
];

const mountCrud = (path, controller) => {
  router.get(path, controller.list);
  router.get(`${path}/:id`, controller.get);
  router.post(path, controller.create);
  router.put(`${path}/:id`, controller.update);
  router.delete(`${path}/:id`, controller.remove);
};

mountCrud(
  "/bs-main-groups",
  createCrudController({
    model: BsMainGroup,
    include: [{ model: BsMainGroup, as: "parentMainGroup" }],
    searchableFields: ["description"],
  })
);

mountCrud(
  "/ledger-groups",
  createCrudController({
    model: LedgerGroup,
    include: [
      { model: BsMainGroup, as: "negativeMainGroup" },
      { model: BsMainGroup, as: "accountMainGroup" },
    ],
    searchableFields: ["group_name", "acc_group_name"],
  })
);

mountCrud(
  "/sub-groups",
  createCrudController({
    model: SubGroup,
    include: subGroupInclude,
    searchableFields: ["name"],
  })
);

mountCrud(
  "/ledgers",
  createCrudController({
    model: Ledger,
    include: ledgerInclude,
    searchableFields: ["ledger_code", "ledger_name", "place", "gst_no", "pan_no"],
    numericFields: ["opening_debit", "opening_credit"],
  })
);

mountCrud(
  "/bill-wise-details",
  createCrudController({
    model: BillWiseDetail,
    include: [{ model: Ledger, as: "ledger", include: ledgerInclude }],
    searchableFields: ["bill_no", "remarks"],
    numericFields: ["debit", "credit"],
    dateField: "bill_date",
  })
);

mountCrud(
  "/tds-masters",
  createCrudController({
    model: TdsMaster,
    include: [{ model: Ledger, as: "accountHead", include: ledgerInclude }],
    searchableFields: ["tds_name", "section_code"],
    numericFields: ["tds_percentage", "sc_percentage", "cess_percentage", "hs_cess_percentage"],
  })
);

mountCrud(
  "/st-type-masters",
  createCrudController({
    model: StTypeMaster,
    include: [{ model: Ledger, as: "accountHead", include: ledgerInclude }],
    searchableFields: ["st_type_name", "section_code"],
    numericFields: ["code", "tax_percentage", "sc_percentage", "cess_percentage", "hs_cess_percentage"],
  })
);

mountCrud(
  "/profit-loss-settings",
  createCrudController({
    model: ProfitLossSetting,
    include: [{ model: Ledger, as: "ledger", include: ledgerInclude }],
    searchableFields: ["description"],
    numericFields: ["sl_no_1", "sl_no"],
  })
);

mountCrud(
  "/reverse-charge-masters",
  createCrudController({
    model: ReverseChargeMaster,
    include: [
      { model: Ledger, as: "roundOffLedger", include: ledgerInclude },
      { model: Ledger, as: "lorryFreightLedger", include: ledgerInclude },
      { model: Ledger, as: "sgstLedger", include: ledgerInclude },
      { model: Ledger, as: "cgstLedger", include: ledgerInclude },
      { model: Ledger, as: "igstLedger", include: ledgerInclude },
      { model: Ledger, as: "creditSgstLedger", include: ledgerInclude },
      { model: Ledger, as: "creditCgstLedger", include: ledgerInclude },
      { model: Ledger, as: "creditIgstLedger", include: ledgerInclude },
    ],
    searchableFields: ["purchase_type"],
    numericFields: ["code"],
  })
);

mountCrud(
  "/sales-tax-forms",
  createCrudController({
    model: SalesTaxForm,
    include: [{ model: Ledger, as: "ledger", include: ledgerInclude }],
    searchableFields: ["form_no", "form_type"],
    numericFields: ["amount"],
    dateField: "received_date",
  })
);

mountCrud(
  "/closing-stock",
  createCrudController({
    model: ClosingStock,
    include: [{ model: Ledger, as: "ledger", include: ledgerInclude }],
    searchableFields: ["ledger_name"],
    numericFields: ["debit_val", "credit_val"],
    dateField: "stock_date",
  })
);

router.get("/dashboard", dashboardController.summary);
router.get("/vouchers", voucherController.list);
router.get("/vouchers/:id", voucherController.get);
router.post("/vouchers", voucherController.create);
router.put("/vouchers/:id", voucherController.update);
router.delete("/vouchers/:id", voucherController.remove);

module.exports = router;
