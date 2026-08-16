const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      required: true // e.g., 'CREATE_BILL', 'VERIFY_VISITOR', 'CHANGE_ROLE'
    },
    module: {
      type: String,
      required: true // e.g., 'Billing', 'GateSecurity', 'UserManagement'
    },
    recordId: { type: mongoose.Schema.Types.ObjectId, default: null },
    oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    ipAddress: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);