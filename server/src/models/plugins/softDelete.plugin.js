import mongoose from 'mongoose';

/**
 * Soft-delete plugin.
 * Adds `isDeleted`, `deletedAt`, `deletedBy` to the schema and scopes all
 * `find*` queries to non-deleted documents by default. Pass `{ withDeleted: true }`
 * via `.setOptions()` to bypass the filter, or use `.findDeleted()`.
 */
export const softDeletePlugin = (schema) => {
  schema.add({
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  });

  const autoFilter = function autoFilter(next) {
    if (this.getOptions?.().withDeleted) return next();
    const filter = this.getFilter?.() ?? {};
    if (!('isDeleted' in filter)) this.where({ isDeleted: false });
    return next();
  };

  schema.pre(/^find/, autoFilter);
  schema.pre('countDocuments', autoFilter);
  schema.pre('estimatedDocumentCount', function (next) {
    next();
  });

  schema.pre('aggregate', function (next) {
    if (this.options?.withDeleted) return next();
    const pipeline = this.pipeline();
    if (!pipeline.length || !pipeline[0].$match || !('isDeleted' in pipeline[0].$match)) {
      pipeline.unshift({ $match: { isDeleted: false } });
    }
    return next();
  });

  schema.methods.softDelete = async function softDelete(userId = null) {
    this.isDeleted = true;
    this.deletedAt = new Date();
    this.deletedBy = userId;
    return this.save();
  };

  schema.methods.restore = async function restore() {
    this.isDeleted = false;
    this.deletedAt = null;
    this.deletedBy = null;
    return this.save();
  };

  schema.statics.findDeleted = function findDeleted(filter = {}) {
    return this.find({ ...filter, isDeleted: true }).setOptions({ withDeleted: true });
  };

  schema.statics.findWithDeleted = function findWithDeleted(filter = {}) {
    return this.find(filter).setOptions({ withDeleted: true });
  };
};
