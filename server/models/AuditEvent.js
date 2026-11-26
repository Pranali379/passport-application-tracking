
const mongoose = require("mongoose");

const auditEventSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    actorRole: {
      type: String,
      enum: ["applicant", "operator", "admin", "system"],
      required: true,
    },

    action: {
      type: String,
      required: true,
    },

    resourceType: {
      type: String,
      required: true,
    },

    resourceId: {
      type: String,
      required: true,
    },

    outcome: {
      type: String,
      enum: ["success", "failure"],
      required: true,
    },

    reason: String,

    correlationId: {
      type: String,
      required: true,
    },

    occurredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

auditEventSchema.index({
  resourceType: 1,
  resourceId: 1,
  occurredAt: -1,
});

auditEventSchema.index({
  actorId: 1,
  occurredAt: -1,
});

module.exports = mongoose.model("AuditEvent", auditEventSchema);
