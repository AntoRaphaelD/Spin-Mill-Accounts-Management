const {
  sequelize,
  Voucher,
  VoucherItem,
  Ledger,
  SubGroup,
  LedgerGroup,
  BsMainGroup,
} = require("../model");

const include = [
  {
    model: VoucherItem,
    as: "items",
    include: [
      {
        model: Ledger,
        as: "ledger",
        include: [
          {
            model: SubGroup,
            as: "subGroup",
            include: [
              { model: LedgerGroup, as: "ledgerGroup" },
              { model: BsMainGroup, as: "mainGroup" },
            ],
          },
        ],
      },
    ],
  },
];

const cleanItems = (items = []) =>
  items
    .filter((item) => item.ledger_id && (Number(item.debit || 0) > 0 || Number(item.credit || 0) > 0))
    .map((item) => ({
      ledger_id: Number(item.ledger_id),
      debit: Number(item.debit || 0),
      credit: Number(item.credit || 0),
      line_narration: item.line_narration || "",
      is_tax_line: Boolean(item.is_tax_line),
      created_by: item.created_by || null,
    }));

const badRequest = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const validateVoucherPayload = async (body, itemRows) => {
  if (!body.voucher_no) throw badRequest("Voucher No is required.");
  if (!body.voucher_date) throw badRequest("Voucher Date is required.");
  if (!body.voucher_type) throw badRequest("Voucher Type is required.");

  try {
    Voucher.assertBalancedItems(itemRows);
  } catch (error) {
    throw badRequest(error.message);
  }

  const ledgerIds = [...new Set(itemRows.map((item) => item.ledger_id))];
  const ledgers = await Ledger.findAll({ where: { id: ledgerIds }, attributes: ["id"] });
  const foundIds = new Set(ledgers.map((ledger) => Number(ledger.id)));
  const missingIds = ledgerIds.filter((id) => !foundIds.has(Number(id)));

  if (missingIds.length) {
    throw badRequest(`Selected ledger does not exist: ${missingIds.join(", ")}.`);
  }
};

const voucherController = {
  async list(req, res, next) {
    try {
      const where = {};
      if (req.query.type) where.voucher_type = req.query.type;
      if (req.query.fromDate && req.query.toDate) {
        where.voucher_date = { [require("sequelize").Op.between]: [req.query.fromDate, req.query.toDate] };
      }
      const rows = await Voucher.findAll({
        where,
        include,
        order: [["voucher_date", "DESC"], ["id", "DESC"]],
      });
      res.json(rows);
    } catch (error) {
      next(error);
    }
  },

  async get(req, res, next) {
    try {
      const row = await Voucher.findByPk(req.params.id, { include });
      if (!row) return res.status(404).json({ message: "Voucher not found" });
      res.json(row);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const itemRows = cleanItems(req.body.items);
      await validateVoucherPayload(req.body, itemRows);
      const result = await Voucher.createWithItems(
        {
          voucher_no: req.body.voucher_no,
          voucher_date: req.body.voucher_date,
          voucher_type: req.body.voucher_type,
          bill_no: req.body.bill_no || null,
          bill_date: req.body.bill_date || null,
          cheque_no: req.body.cheque_no || null,
          cheque_date: req.body.cheque_date || null,
          narration: req.body.narration || "",
          status: req.body.status || "Active",
          created_by: req.body.created_by || null,
        },
        itemRows
      );
      const voucher = await Voucher.findByPk(result.voucher.id, { include });
      res.status(201).json(voucher);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    const transaction = await sequelize.transaction();
    try {
      const voucher = await Voucher.findByPk(req.params.id, { transaction });
      if (!voucher) {
        await transaction.rollback();
        return res.status(404).json({ message: "Voucher not found" });
      }

      const itemRows = cleanItems(req.body.items);
      await validateVoucherPayload(req.body, itemRows);
      const totals = Voucher.assertBalancedItems(itemRows);
      await voucher.update(
        {
          voucher_no: req.body.voucher_no,
          voucher_date: req.body.voucher_date,
          voucher_type: req.body.voucher_type,
          bill_no: req.body.bill_no || null,
          bill_date: req.body.bill_date || null,
          cheque_no: req.body.cheque_no || null,
          cheque_date: req.body.cheque_date || null,
          narration: req.body.narration || "",
          total_amount: totals.debit,
          status: req.body.status || "Active",
        },
        { transaction }
      );
      await VoucherItem.destroy({ where: { voucher_id: voucher.id }, force: true, transaction });
      await VoucherItem.bulkCreate(
        itemRows.map((item) => ({ ...item, voucher_id: voucher.id })),
        { transaction, validate: true }
      );
      await transaction.commit();
      res.json(await Voucher.findByPk(voucher.id, { include }));
    } catch (error) {
      await transaction.rollback();
      next(error);
    }
  },

  async remove(req, res, next) {
    const transaction = await sequelize.transaction();
    try {
      const voucher = await Voucher.findByPk(req.params.id, { transaction });
      if (!voucher) {
        await transaction.rollback();
        return res.status(404).json({ message: "Voucher not found" });
      }
      await VoucherItem.destroy({ where: { voucher_id: voucher.id }, force: true, transaction });
      await voucher.destroy({ transaction });
      await transaction.commit();
      res.status(204).end();
    } catch (error) {
      await transaction.rollback();
      next(error);
    }
  },
};

module.exports = voucherController;
