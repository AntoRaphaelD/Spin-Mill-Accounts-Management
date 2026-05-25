const { Op } = require("sequelize");

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return 0;
  return Number(value);
};

const buildWhere = (query, searchableFields = []) => {
  const where = {};

  if (query.search && searchableFields.length) {
    where[Op.or] = searchableFields.map((field) => ({
      [field]: { [Op.like]: `%${query.search}%` },
    }));
  }

  if (query.fromDate && query.toDate && query.dateField) {
    where[query.dateField] = { [Op.between]: [query.fromDate, query.toDate] };
  }

  return where;
};

const createCrudController = ({
  model,
  include = [],
  searchableFields = [],
  numericFields = [],
  dateField,
}) => ({
  async list(req, res, next) {
    try {
      const where = buildWhere(
        { ...req.query, dateField: req.query.dateField || dateField },
        searchableFields
      );
      const rows = await model.findAll({
        where,
        include,
        order: [["created_at", "DESC"]],
      });
      res.json(rows);
    } catch (error) {
      next(error);
    }
  },

  async get(req, res, next) {
    try {
      const row = await model.findByPk(req.params.id, { include });
      if (!row) return res.status(404).json({ message: "Record not found" });
      res.json(row);
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const payload = { ...req.body };
      numericFields.forEach((field) => {
        payload[field] = toNumber(payload[field]);
      });
      const row = await model.create(payload);
      res.status(201).json(row);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const row = await model.findByPk(req.params.id);
      if (!row) return res.status(404).json({ message: "Record not found" });

      const payload = { ...req.body };
      numericFields.forEach((field) => {
        payload[field] = toNumber(payload[field]);
      });
      await row.update(payload);
      res.json(row);
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const row = await model.findByPk(req.params.id);
      if (!row) return res.status(404).json({ message: "Record not found" });
      await row.destroy();
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  },
});

module.exports = { createCrudController };
