const {
  fetchStoresForUser,
  fetchStoreSummary,
  getStoreById,
  getUserById,
  upsertRating,
  deleteRating,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { resolveUserId } = require("../utils/requestContext");
const {
  normalizeText,
  parseOptionalNumber,
  isValidRating,
} = require("../utils/validators");

const listStores = async (request, response, next) => {
  try {
    const userId = resolveUserId(request);
    const stores = await fetchStoresForUser(userId, {
      name: normalizeText(request.query?.name),
      address: normalizeText(request.query?.address),
      sort: normalizeText(request.query?.sort),
    });

    response.json({
      message: "Stores fetched successfully.",
      userId,
      stores,
    });
  } catch (error) {
    next(error);
  }
};

const saveStoreRating = async (request, response, next) => {
  try {
    const storeId = Number(request.params.storeId);
    const userId = resolveUserId(request);
    const userRating = parseOptionalNumber(request.body?.userRating);

    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw createError(400, "A valid store id is required.");
    }

    if (!userId) {
      throw createError(400, "A valid user id is required to rate a store.");
    }

    if (userRating == null || !isValidRating(userRating)) {
      throw createError(
        400,
        "Rating must be a whole number between 0 and 5."
      );
    }

    const [store, user] = await Promise.all([
      getStoreById(storeId),
      getUserById(userId),
    ]);

    if (!store) {
      throw createError(404, "Store not found.");
    }

    if (!user) {
      throw createError(404, "User not found.");
    }

    if (userRating === 0) {
      await deleteRating(userId, storeId);
    } else {
      await upsertRating({
        userId,
        storeId,
        rating: userRating,
      });
    }

    const updatedStore = await fetchStoreSummary(storeId, userId);

    response.json({
      message:
        userRating === 0
          ? "Rating removed successfully."
          : "Rating saved successfully.",
      store: updatedStore,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listStores,
  saveStoreRating,
};
