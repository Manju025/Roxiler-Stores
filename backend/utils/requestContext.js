const { parseId } = require("./validators");

const resolveUserId = (request) => {
  const fallbackUserId = process.env.DEFAULT_USER_ID || 1;

  return (
    parseId(request.body?.userId) ||
    parseId(request.query?.userId) ||
    parseId(request.get("x-user-id")) ||
    parseId(fallbackUserId)
  );
};

const resolveOwnerId = (request) =>
  parseId(request.body?.ownerId) ||
  parseId(request.query?.ownerId) ||
  parseId(request.get("x-owner-id"));

module.exports = {
  resolveUserId,
  resolveOwnerId,
};
