const { parseId } = require("./validators");

const resolveRequestId = (request, bodyKey, queryKey, headerName, fallback) =>
  parseId(request.body?.[bodyKey]) ||
  parseId(request.query?.[queryKey]) ||
  parseId(request.get(headerName)) ||
  parseId(fallback);

const resolveUserId = (request) =>
  resolveRequestId(
    request,
    "userId",
    "userId",
    "x-user-id",
    process.env.DEFAULT_USER_ID || 1
  );

const resolveOwnerId = (request) =>
  resolveRequestId(request, "ownerId", "ownerId", "x-owner-id");

module.exports = {
  resolveUserId,
  resolveOwnerId,
};
