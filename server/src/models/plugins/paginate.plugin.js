/**
 * Lightweight pagination plugin.
 * Usage:
 *   const result = await Model.paginate({ filter, page, limit, sort, populate, select });
 *   // returns { items, page, limit, total, pages, hasNext, hasPrev }
 */
export const paginatePlugin = (schema) => {
  schema.statics.paginate = async function paginate({
    filter = {},
    page = 1,
    limit = 20,
    sort = { createdAt: -1 },
    populate = null,
    select = null,
    lean = false,
  } = {}) {
    const safePage = Math.max(1, Number(page));
    const safeLimit = Math.min(100, Math.max(1, Number(limit)));
    const skip = (safePage - 1) * safeLimit;

    let query = this.find(filter).sort(sort).skip(skip).limit(safeLimit);
    if (select) query = query.select(select);
    if (populate) {
      const populations = Array.isArray(populate) ? populate : [populate];
      populations.forEach((p) => {
        query = query.populate(p);
      });
    }
    if (lean) query = query.lean();

    const [items, total] = await Promise.all([query.exec(), this.countDocuments(filter)]);
    const pages = Math.ceil(total / safeLimit) || 1;

    return {
      items,
      page: safePage,
      limit: safeLimit,
      total,
      pages,
      hasNext: safePage < pages,
      hasPrev: safePage > 1,
    };
  };
};
