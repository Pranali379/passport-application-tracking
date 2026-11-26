
const APPLICATION_STATUSES = require("../constants/applicationStatuses");

// Defines which roles can perform each transition.
const TRANSITIONS = {
  DRAFT: {
    DOCUMENTS_PENDING: ["applicant"],
  },

  DOCUMENTS_PENDING: {
    READY_FOR_REVIEW: ["applicant"],
  },

  READY_FOR_REVIEW: {
    UNDER_REVIEW: ["operator", "admin"],
  },

  UNDER_REVIEW: {
    CORRECTION_REQUIRED: ["operator", "admin"],
    SUBMITTED_SIMULATED: ["operator", "admin"],
  },

  CORRECTION_REQUIRED: {
    DOCUMENTS_PENDING: ["applicant"],
  },

  SUBMITTED_SIMULATED: {
    CLOSED: ["operator", "admin"],
  },

  CLOSED: {},
};

function canTransition(currentStatus, nextStatus, role) {
  const allowedRoles = TRANSITIONS[currentStatus]?.[nextStatus];

  if (!allowedRoles) {
    return false;
  }

  return allowedRoles.includes(role);
}

function getAvailableTransitions(currentStatus, role) {
  const possibleTransitions = TRANSITIONS[currentStatus] || {};

  return Object.entries(possibleTransitions)
    .filter(([, roles]) => roles.includes(role))
    .map(([nextStatus]) => nextStatus);
}

module.exports = {
  TRANSITIONS,
  canTransition,
  getAvailableTransitions,
};
