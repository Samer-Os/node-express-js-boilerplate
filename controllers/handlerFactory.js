const mongoose = require("mongoose");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const QueryHelper = require("../utils/queryHelper");
const { sendSuccess } = require("../utils/response");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return next(new AppError("Invalid ID format", 400));
    }

    const doc = await Model.findByIdAndDelete(id);

    if (!doc) {
      return next(new AppError("No document found with that ID", 404));
    }

    return sendSuccess(res, 204, null, "Resource deleted successfully");
  });

exports.updateOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return next(new AppError("Invalid ID format", 400));
    }

    const doc = await Model.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!doc) {
      return next(new AppError("No document found with that ID", 404));
    }

    return sendSuccess(res, 200, doc, "Resource updated successfully");
  });

exports.createOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.create(req.body);

    return sendSuccess(res, 201, doc, "Resource created successfully");
  });

exports.getOne = (Model, populateOptions) =>
  catchAsync(async (req, res, next) => {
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
  });

exports.getAll =
  (Model, searchableFields = []) =>
  catchAsync(async (req, res, next) => {
    const features = new QueryHelper(Model.find(), req.query)
      .filter()
      .search(searchableFields)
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
  });
