const {
  getUserById,
  fetchStoreOwnerStats,
  fetchStoreOwnerRatings,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { resolveOwnerId } = require("../utils/requestContext");
const { normalizeText } = require("../utils/validators");

const getDashboard = async (request, response, next) => {
  try {
    const ownerId = resolveOwnerId(request);

    if (!ownerId) {
      throw createError(400, "An owner id is required.");
    }

    const owner = await getUserById(ownerId);

    if (!owner) {
      throw createError(404, "Store owner not found.");
    }

    const [stats, recentRatings] = await Promise.all([
      fetchStoreOwnerStats(ownerId),
      fetchStoreOwnerRatings(ownerId, { sortBy: "latest" }),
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
  } catch (error) {
    next(error);
  }
};

const listRatings = async (request, response, next) => {
  try {
    const ownerId = resolveOwnerId(request);

    if (!ownerId) {
      throw createError(400, "An owner id is required.");
    }

    const owner = await getUserById(ownerId);

    if (!owner) {
      throw createError(404, "Store owner not found.");
    }

    const ratings = await fetchStoreOwnerRatings(ownerId, {
      name: normalizeText(request.query?.name),
      email: normalizeText(request.query?.email),
      sortBy: normalizeText(request.query?.sortBy),
    });

    response.json({
      message: "Store owner ratings fetched successfully.",
      ratings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  listRatings,
};
