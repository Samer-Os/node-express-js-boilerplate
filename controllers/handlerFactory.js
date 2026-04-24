const mongoose = require("mongoose");
const AppError = require("../utils/appError");
const QueryHelper = require("../utils/queryHelper");
const { sendSuccess } = require("../utils/response");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.deleteOne = (Model) => async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError("Invalid ID format", 400));
  }

  const doc = await Model.findByIdAndDelete(id);

  if (!doc) {
    return next(new AppError("No document found with that ID", 404));
  }

  // 204 means "No Content", which is the standard status code for a successful deletion
  return sendSuccess(res, 204, null, "Resource deleted successfully");
};

exports.updateOne = (Model) => async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError("Invalid ID format", 400));
  }

  // Note: req.body is already perfectly safe here because Zod checked it at the route level!
  const doc = await Model.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!doc) {
    return next(new AppError("No document found with that ID", 404));
  }

  return sendSuccess(res, 200, doc, "Resource updated successfully");
};

exports.createOne = (Model) => async (req, res, next) => {
  const doc = await Model.create(req.body);

  return sendSuccess(res, 201, doc, "Resource created successfully");
};

exports.getOne = (Model, populateOptions) => async (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return next(new AppError("Invalid ID format", 400));
  }

  let query = Model.findById(id);
  if (populateOptions) query = query.populate(populateOptions);

  const doc = await query;

  if (!doc) {
    return next(new AppError("No document found with that ID", 404));
  }

  return sendSuccess(res, 200, doc);
};

// NEW: Added searchableFields array!
exports.getAll =
  (Model, searchableFields = []) =>
  async (req, res, next) => {
    const features = new QueryHelper(Model.find(), req.query)
      .filter()
      .search(searchableFields) // Passes the specific fields to search through
      .sort()
      .limitFields()
      .paginate();

    await features.countTotal();
    const docs = await features.query;
    const paginationInfo = features.getPaginationInfo();

    return sendSuccess(res, 200, {
      data: docs,
      meta: paginationInfo,
    });
  };
