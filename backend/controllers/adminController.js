const {
  createUser,
  createStore,
  getUserByEmail,
  getUserById,
  fetchAdminStats,
  fetchRecentUsers,
  fetchRecentStores,
  fetchUsers,
  fetchAdminStores,
  fetchAllRatings,
} = require("../data/storeData");
const { createError } = require("../utils/http");
const { hashPassword } = require("../utils/passwords");
const {
  readUserInput,
  readStoreInput,
  sanitizeUser,
  assertValidPassword,
  validateUserInput,
  validateStoreInput,
} = require("../utils/userHelpers");
const { normalizeText, normalizeRole, parseId } = require("../utils/validators");

const getDashboard = async (_request, response) => {
  const [stats, recentUsers, recentStores] = await Promise.all([
    fetchAdminStats(),
    fetchRecentUsers(),
    fetchRecentStores(),
  ]);

  response.json({
    message: "Admin dashboard fetched successfully.",
    stats,
    recentUsers,
    recentStores,
  });
};

const listUsers = async (request, response) => {
  const users = await fetchUsers({
    name: normalizeText(request.query?.name),
    email: normalizeText(request.query?.email),
    address: normalizeText(request.query?.address),
    role: normalizeRole(request.query?.role),
  });

  response.json({
    message: "Users fetched successfully.",
    users,
  });
};

const addUser = async (request, response) => {
  const userInput = readUserInput(request.body, "user");
  validateUserInput(userInput);

  const existingUser = await getUserByEmail(userInput.email);

  if (existingUser) {
    throw createError(409, "A user with this email already exists.");
  }

  const hashedPassword = await hashPassword(userInput.password);
  const user = await createUser({
    ...userInput,
    password: hashedPassword,
  });

  response.status(201).json({
    message: "User created successfully.",
    user: sanitizeUser(user),
  });
};

const listStores = async (request, response) => {
  const stores = await fetchAdminStores({
    name: normalizeText(request.query?.name),
    email: normalizeText(request.query?.email),
    address: normalizeText(request.query?.address),
    ownerId: parseId(request.query?.ownerId),
  });

  response.json({
    message: "Stores fetched successfully.",
    stores,
  });
};

const addStore = async (request, response) => {
  const storeInput = readStoreInput(request.body);
  validateStoreInput(storeInput);

  let storeOwnerId = storeInput.ownerId;

  if (storeOwnerId) {
    const [ownerById, existingOwner] = await Promise.all([
      getUserById(storeOwnerId),
      getUserByEmail(storeInput.email),
    ]);

    if (!ownerById) {
      throw createError(404, "The selected store owner does not exist.");
    }

    if (existingOwner && existingOwner.id !== storeOwnerId) {
      throw createError(
        409,
        "That email already belongs to a different user account."
      );
    }
  } else {
    assertValidPassword(storeInput.password, "Password must");

    const existingOwner = await getUserByEmail(storeInput.email);

    if (existingOwner) {
      throw createError(409, "A user with this email already exists.");
    }

    const hashedPassword = await hashPassword(storeInput.password);
    const owner = await createUser({
      name: storeInput.name,
      email: storeInput.email,
      password: hashedPassword,
      address: storeInput.address,
      role: "store_owner",
    });

    storeOwnerId = owner.id;
  }

  const store = await createStore({
    name: storeInput.name,
    email: storeInput.email,
    address: storeInput.address,
    ownerId: storeOwnerId,
  });

  response.status(201).json({
    message: "Store created successfully.",
    store,
  });
};

const listRatings = async (request, response) => {
  const ratings = await fetchAllRatings({
    storeName: normalizeText(request.query?.storeName),
    userName: normalizeText(request.query?.userName),
  });

  response.json({
    message: "Ratings fetched successfully.",
    ratings,
  });
};

module.exports = {
  getDashboard,
  listUsers,
  addUser,
  listStores,
  addStore,
  listRatings,
};
