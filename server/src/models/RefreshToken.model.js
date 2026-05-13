import mongoose from 'mongoose';

const { Schema, Types } = mongoose;

const refreshTokenSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true },
    userAgent: String,
    ip: String,
    isRevoked: { type: Boolean, default: false, index: true },
    revokedAt: Date,
    replacedByHash: String, // for rotation tracking
  },
  { timestamps: true },
);

// TTL: auto-purge once a refresh token expires
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
refreshTokenSchema.index({ user: 1, isRevoked: 1, expiresAt: 1 });

refreshTokenSchema.methods.isActive = function isActive() {
  return !this.isRevoked && this.expiresAt > new Date();
};

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
