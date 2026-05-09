const { pool } = require("../config/db");

const mapUser = (row) => {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    address: row.address || "",
    role: typeof row.role === "string" ? row.role.toLowerCase() : row.role,
    createdAt: row.createdAt,
    password: row.password,
  };
};

const mapStore = (row) => {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    address: row.address || "",
    ownerId: row.ownerId == null ? null : Number(row.ownerId),
    ownerName: row.ownerName || null,
    ownerEmail: row.ownerEmail || null,
    overallRating: Number(row.overallRating || 0),
    userRating: Number(row.userRating || 0),
    ratingsCount: Number(row.ratingsCount || 0),
    createdAt: row.createdAt,
  };
};

const mapRating = (row) => ({
  id: Number(row.id),
  userId: Number(row.userId),
  userName: row.userName,
  userEmail: row.userEmail,
  storeId: Number(row.storeId),
  storeName: row.storeName,
  rating: Number(row.rating),
  createdAt: row.createdAt,
});

const getUserByEmail = async (email) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, password, address, role, created_at AS createdAt
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  return mapUser(rows[0]);
};

const getUserById = async (userId) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, password, address, role, created_at AS createdAt
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  return mapUser(rows[0]);
};

const createUser = async ({ name, email, password, address, role }) => {
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password, address, role)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, password, address || null, role]
  );

  return getUserById(result.insertId);
};

const updateUserPassword = async (userId, password) => {
  await pool.query("UPDATE users SET password = ? WHERE id = ?", [
    password,
    userId,
  ]);

  return getUserById(userId);
};

const getStoreById = async (storeId) => {
  const [rows] = await pool.query(
    `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id AS ownerId,
        s.created_at AS createdAt,
        u.name AS ownerName,
        u.email AS ownerEmail
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      WHERE s.id = ?
      LIMIT 1`,
    [storeId]
  );

  return mapStore(rows[0]);
};

const createStore = async ({ name, email, address, ownerId }) => {
  const [result] = await pool.query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES (?, ?, ?, ?)`,
    [name, email, address || null, ownerId || null]
  );

  return getStoreById(result.insertId);
};

const fetchStoresForUser = async (userId, filters = {}) => {
  const conditions = [];
  const values = [userId || null];

  if (filters.name) {
    conditions.push("s.name LIKE ?");
    values.push(`%${filters.name}%`);
  }

  if (filters.address) {
    conditions.push("COALESCE(s.address, '') LIKE ?");
    values.push(`%${filters.address}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sortMap = {
    high: "overallRating DESC, s.name ASC",
    low: "overallRating ASC, s.name ASC",
    alpha: "s.name ASC",
    "alpha-desc": "s.name DESC",
    newest: "s.created_at DESC",
  };

  const orderBy = sortMap[filters.sort] || "s.name ASC";

  const [rows] = await pool.query(
    `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id AS ownerId,
        s.created_at AS createdAt,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS overallRating,
        COALESCE(MAX(CASE WHEN r.user_id = ? THEN r.rating END), 0) AS userRating,
        COUNT(r.id) AS ratingsCount
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at
      ORDER BY ${orderBy}`,
    values
  );

  return rows.map(mapStore);
};

const fetchStoreSummary = async (storeId, userId) => {
  const [rows] = await pool.query(
    `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id AS ownerId,
        s.created_at AS createdAt,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS overallRating,
        COALESCE(MAX(CASE WHEN r.user_id = ? THEN r.rating END), 0) AS userRating,
        COUNT(r.id) AS ratingsCount
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE s.id = ?
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at
      LIMIT 1`,
    [userId || null, storeId]
  );

  return mapStore(rows[0]);
};

const getRatingByUserAndStore = async (userId, storeId) => {
  const [rows] = await pool.query(
    `SELECT
        id,
        user_id AS userId,
        store_id AS storeId,
        rating,
        created_at AS createdAt
      FROM ratings
      WHERE user_id = ? AND store_id = ?
      LIMIT 1`,
    [userId, storeId]
  );

  if (!rows[0]) {
    return null;
  }

  return {
    id: Number(rows[0].id),
    userId: Number(rows[0].userId),
    storeId: Number(rows[0].storeId),
    rating: Number(rows[0].rating),
    createdAt: rows[0].createdAt,
  };
};

const upsertRating = async ({ userId, storeId, rating }) => {
  const existingRating = await getRatingByUserAndStore(userId, storeId);

  if (existingRating) {
    await pool.query("UPDATE ratings SET rating = ? WHERE id = ?", [
      rating,
      existingRating.id,
    ]);

    return existingRating.id;
  }

  const [result] = await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES (?, ?, ?)`,
    [userId, storeId, rating]
  );

  return result.insertId;
};

const deleteRating = async (userId, storeId) => {
  await pool.query(
    "DELETE FROM ratings WHERE user_id = ? AND store_id = ?",
    [userId, storeId]
  );
};

const fetchAdminStats = async () => {
  const [rows] = await pool.query(
    `SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM stores) AS totalStores,
        (SELECT COUNT(*) FROM ratings) AS totalRatings,
        (SELECT COALESCE(ROUND(AVG(rating), 1), 0) FROM ratings) AS averageRating`
  );

  return {
    totalUsers: Number(rows[0].totalUsers || 0),
    totalStores: Number(rows[0].totalStores || 0),
    totalRatings: Number(rows[0].totalRatings || 0),
    averageRating: Number(rows[0].averageRating || 0),
  };
};

const fetchRecentUsers = async (limit = 5) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, address, role, created_at AS createdAt
     FROM users
     ORDER BY created_at DESC
     LIMIT ?`,
    [limit]
  );

  return rows.map(mapUser).map(({ password, ...user }) => user);
};

const fetchRecentStores = async (limit = 5) => {
  const [rows] = await pool.query(
    `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id AS ownerId,
        s.created_at AS createdAt,
        u.name AS ownerName,
        u.email AS ownerEmail,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS overallRating,
        COUNT(r.id) AS ratingsCount
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      LEFT JOIN ratings r ON r.store_id = s.id
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at, u.name, u.email
      ORDER BY s.created_at DESC
      LIMIT ?`,
    [limit]
  );

  return rows.map(mapStore);
};

const fetchUsers = async (filters = {}) => {
  const conditions = [];
  const values = [];

  if (filters.name) {
    conditions.push("name LIKE ?");
    values.push(`%${filters.name}%`);
  }

  if (filters.email) {
    conditions.push("email LIKE ?");
    values.push(`%${filters.email}%`);
  }

  if (filters.address) {
    conditions.push("COALESCE(address, '') LIKE ?");
    values.push(`%${filters.address}%`);
  }

  if (filters.role) {
    conditions.push("LOWER(role) = ?");
    values.push(filters.role);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await pool.query(
    `SELECT id, name, email, address, role, created_at AS createdAt
     FROM users
     ${whereClause}
     ORDER BY created_at DESC`,
    values
  );

  return rows.map(mapUser).map(({ password, ...user }) => user);
};

const fetchAdminStores = async (filters = {}) => {
  const conditions = [];
  const values = [];

  if (filters.name) {
    conditions.push("s.name LIKE ?");
    values.push(`%${filters.name}%`);
  }

  if (filters.email) {
    conditions.push("s.email LIKE ?");
    values.push(`%${filters.email}%`);
  }

  if (filters.address) {
    conditions.push("COALESCE(s.address, '') LIKE ?");
    values.push(`%${filters.address}%`);
  }

  if (filters.ownerId) {
    conditions.push("s.owner_id = ?");
    values.push(filters.ownerId);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await pool.query(
    `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id AS ownerId,
        s.created_at AS createdAt,
        u.name AS ownerName,
        u.email AS ownerEmail,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS overallRating,
        COUNT(r.id) AS ratingsCount
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at, u.name, u.email
      ORDER BY s.created_at DESC`,
    values
  );

  return rows.map(mapStore);
};

const fetchAllRatings = async (filters = {}) => {
  const conditions = [];
  const values = [];

  if (filters.storeName) {
    conditions.push("s.name LIKE ?");
    values.push(`%${filters.storeName}%`);
  }

  if (filters.userName) {
    conditions.push("u.name LIKE ?");
    values.push(`%${filters.userName}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await pool.query(
    `SELECT
        r.id,
        r.user_id AS userId,
        r.store_id AS storeId,
        r.rating,
        r.created_at AS createdAt,
        u.name AS userName,
        u.email AS userEmail,
        s.name AS storeName
      FROM ratings r
      INNER JOIN users u ON u.id = r.user_id
      INNER JOIN stores s ON s.id = r.store_id
      ${whereClause}
      ORDER BY r.created_at DESC`,
    values
  );

  return rows.map(mapRating);
};

const fetchStoreOwnerStats = async (ownerId) => {
  const [rows] = await pool.query(
    `SELECT
        COUNT(r.id) AS totalRatings,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS averageRating,
        COUNT(DISTINCT s.id) AS totalStores
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE s.owner_id = ?`,
    [ownerId]
  );

  return {
    totalRatings: Number(rows[0].totalRatings || 0),
    averageRating: Number(rows[0].averageRating || 0),
    totalStores: Number(rows[0].totalStores || 0),
  };
};

const fetchStoreOwnerRatings = async (ownerId, filters = {}) => {
  const conditions = ["s.owner_id = ?"];
  const values = [ownerId];

  if (filters.name) {
    conditions.push("u.name LIKE ?");
    values.push(`%${filters.name}%`);
  }

  if (filters.email) {
    conditions.push("u.email LIKE ?");
    values.push(`%${filters.email}%`);
  }

  const sortMap = {
    latest: "r.created_at DESC",
    oldest: "r.created_at ASC",
    highest: "r.rating DESC",
    lowest: "r.rating ASC",
    name: "u.name ASC",
    email: "u.email ASC",
  };

  const orderBy = sortMap[filters.sortBy] || sortMap.latest;

  const [rows] = await pool.query(
    `SELECT
        r.id,
        r.user_id AS userId,
        r.store_id AS storeId,
        r.rating,
        r.created_at AS createdAt,
        u.name AS userName,
        u.email AS userEmail,
        s.name AS storeName
      FROM ratings r
      INNER JOIN users u ON u.id = r.user_id
      INNER JOIN stores s ON s.id = r.store_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${orderBy}`,
    values
  );

  return rows.map(mapRating);
};

module.exports = {
  getUserByEmail,
  getUserById,
  createUser,
  updateUserPassword,
  getStoreById,
  createStore,
  fetchStoresForUser,
  fetchStoreSummary,
  getRatingByUserAndStore,
  upsertRating,
  deleteRating,
  fetchAdminStats,
  fetchRecentUsers,
  fetchRecentStores,
  fetchUsers,
  fetchAdminStores,
  fetchAllRatings,
  fetchStoreOwnerStats,
  fetchStoreOwnerRatings,
};
