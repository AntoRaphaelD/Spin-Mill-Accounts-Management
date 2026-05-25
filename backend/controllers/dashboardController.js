const {
  Voucher,
  Ledger,
  VoucherItem,
  BillWiseDetail,
  SalesTaxForm,
  ClosingStock,
} = require("../model");

const dashboardController = {
  async summary(_req, res, next) {
    try {
      const [voucherCount, ledgerCount, pendingBills, taxForms, stockRows] = await Promise.all([
        Voucher.count(),
        Ledger.count(),
        BillWiseDetail.count(),
        SalesTaxForm.count(),
        ClosingStock.count(),
      ]);

      const vouchers = await Voucher.findAll({
        include: [{ model: VoucherItem, as: "items" }],
        order: [["voucher_date", "DESC"]],
        limit: 8,
      });

      const voucherTotal = vouchers.reduce((sum, row) => sum + Number(row.total_amount || 0), 0);

      res.json({
        voucherCount,
        ledgerCount,
        pendingBills,
        taxForms,
        stockRows,
        voucherTotal,
        recentVouchers: vouchers,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = dashboardController;
