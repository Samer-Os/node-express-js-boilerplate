class QueryHelper {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.totalDocs = 0;
    this.currentPage = 1;
    this.limit = 20;
  }

  filter() {
    const queryObj = { ...this.queryString };
    // 'search' is added to excluded fields so it doesn't mess up exact filtering
    const excludedFields = ["page", "sort", "limit", "fields", "search"];
    excludedFields.forEach((el) => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  // Dynamic search that works for any model
  search(searchableFields = []) {
    if (this.queryString.search && searchableFields.length > 0) {
      // Escape special regex characters to prevent ReDoS attacks
      const escaped = this.queryString.search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );
      const searchRegex = new RegExp(escaped, "i");

      const searchConditions = searchableFields.map((field) => ({
        [field]: searchRegex,
      }));

      this.query = this.query.find({ $or: searchConditions });
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  paginate() {
    this.currentPage = Math.max(this.queryString.page * 1 || 1, 1);
    this.limit = Math.min(this.queryString.limit * 1 || 20, 100);
    const skip = (this.currentPage - 1) * this.limit;

    this.query = this.query.skip(skip).limit(this.limit);
    return this;
  }

  async countTotal() {
    // Count documents based on the filters before pagination cuts them off
    const countQuery = this.query.model.find(this.query.getQuery());
    this.totalDocs = await countQuery.countDocuments();
    return this;
  }

  getPaginationInfo() {
    return {
      currentPage: this.currentPage,
      limit: this.limit,
      totalDocs: this.totalDocs,
      totalPages: Math.ceil(this.totalDocs / this.limit),
    };
  }
}

module.exports = QueryHelper;
