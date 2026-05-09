const {
  getUserById,
  fetchStoreOwnerStats,
  fetchStoreOwnerRatings,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { resolveOwnerId } = require("../utils/requestContext");
const { normalizeText } = require("../utils/validators");

const getOwner = async (request) => {
  const ownerId = resolveOwnerId(request);

  if (!ownerId) {
    throw createError(400, "An owner id is required.");
  }

  const owner = await getUserById(ownerId);

  if (!owner) {
    throw createError(404, "Store owner not found.");
  }

  return owner;
};

const getDashboard = async (request, response) => {
  const owner = await getOwner(request);
  const [stats, recentRatings] = await Promise.all([
    fetchStoreOwnerStats(owner.id),
    fetchStoreOwnerRatings(owner.id, { sortBy: "latest" }),
  ]);

  response.json({
    message: "Store owner dashboard fetched successfully.",
    owner: {
      id: owner.id,
      name: owner.name,
      email: owner.email,
    },
    stats,
    recentRatings: recentRatings.slice(0, 5),
  });
};

const listRatings = async (request, response) => {
  const owner = await getOwner(request);
  const ratings = await fetchStoreOwnerRatings(owner.id, {
    name: normalizeText(request.query?.name),
    email: normalizeText(request.query?.email),
    sortBy: normalizeText(request.query?.sortBy),
  });

  response.json({
    message: "Store owner ratings fetched successfully.",
    ratings,
  });
};

module.exports = {
  getDashboard,
  listRatings,
};
