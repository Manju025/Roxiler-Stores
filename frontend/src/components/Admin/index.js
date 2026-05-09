import { useEffect, useState } from "react";
import { FaHome, FaStar, FaUsers, FaStore } from "react-icons/fa";
import { RiUserAddFill } from "react-icons/ri";
import { FiTrendingUp } from "react-icons/fi";
import Rating from "@mui/material/Rating";
import Menu from "../../tools/BasicMenu";
import { useAuth } from "../../context/AuthContext";
import {
  createAdminStore,
  createAdminUser,
  fetchAdminDashboard,
  fetchAdminRatings,
  fetchAdminStores,
  fetchAdminUsers,
} from "../../services/api";
import "./Admin.css";

const initialUserForm = {
  name: "",
  email: "",
  password: "",
  address: "",
  role: "user",
};

const initialStoreForm = {
  name: "",
  address: "",
  email: "",
  password: "",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,16}$/;

const getAdminData = (currentUser) =>
  Promise.all([
    fetchAdminDashboard(currentUser),
    fetchAdminUsers(currentUser),
    fetchAdminStores(currentUser),
    fetchAdminRatings(currentUser),
  ]);

const formatDisplayDate = (date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const Admin = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sort, setSort] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [dashboard, setDashboard] = useState({
    stats: {
      totalUsers: 0,
      totalStores: 0,
      totalRatings: 0,
      averageRating: 0,
    },
    recentUsers: [],
    recentStores: [],
  });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [userNameQuery, setUserNameQuery] = useState("");
  const [userAddressQuery, setUserAddressQuery] = useState("");
  const [storeNameQuery, setStoreNameQuery] = useState("");
  const [storeAddressQuery, setStoreAddressQuery] = useState("");
  const [ratingsQuery, setRatingsQuery] = useState("");
  const [newUser, setNewUser] = useState(initialUserForm);
  const [newStore, setNewStore] = useState(initialStoreForm);
  const [userErrors, setUserErrors] = useState({});
  const [storeErrors, setStoreErrors] = useState({});

  const refreshAdminData = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const [dashboardResponse, usersResponse, storesResponse, ratingsResponse] =
        await getAdminData(user);

      setDashboard({
        stats: dashboardResponse.stats,
        recentUsers: dashboardResponse.recentUsers || [],
        recentStores: dashboardResponse.recentStores || [],
      });
      setUsers(usersResponse.users || []);
      setStores(storesResponse.stores || []);
      setRatings(ratingsResponse.ratings || []);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load admin data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialAdminData = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const [
          dashboardResponse,
          usersResponse,
          storesResponse,
          ratingsResponse,
        ] = await getAdminData(user);

        setDashboard({
          stats: dashboardResponse.stats,
          recentUsers: dashboardResponse.recentUsers || [],
          recentStores: dashboardResponse.recentStores || [],
        });
        setUsers(usersResponse.users || []);
        setStores(storesResponse.stores || []);
        setRatings(ratingsResponse.ratings || []);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load admin data.");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialAdminData();
  }, [user]);

  const validateUserForm = () => {
    const errors = {};

    if (newUser.name.trim().length < 2 || newUser.name.trim().length > 60) {
      errors.name = "Name must be between 2 and 60 characters.";
    }

    if (!emailRegex.test(newUser.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (newUser.address.trim().length > 400) {
      errors.address = "Address must be 400 characters or fewer.";
    }

    if (!passwordRegex.test(newUser.password)) {
      errors.password =
        "Password must be 8-16 characters with one uppercase letter and one special character.";
    }

    setUserErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStoreForm = () => {
    const errors = {};

    if (newStore.name.trim().length < 2 || newStore.name.trim().length > 100) {
      errors.name = "Store name must be between 2 and 100 characters.";
    }

    if (!emailRegex.test(newStore.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (newStore.address.trim().length > 400) {
      errors.address = "Address must be 400 characters or fewer.";
    }

    if (!passwordRegex.test(newStore.password)) {
      errors.password =
        "Password must be 8-16 characters with one uppercase letter and one special character.";
    }

    setStoreErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddUser = async (event) => {
    event.preventDefault();

    if (!validateUserForm()) {
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");
      await createAdminUser(newUser, user);
      setSuccessMessage("User created successfully.");
      setNewUser(initialUserForm);
      setUserErrors({});
      setActiveTab("users");
      await refreshAdminData();
    } catch (error) {
      setErrorMessage(error.message || "Unable to create user.");
    }
  };

  const handleAddStore = async (event) => {
    event.preventDefault();

    if (!validateStoreForm()) {
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");
      await createAdminStore(newStore, user);
      setSuccessMessage("Store created successfully.");
      setNewStore(initialStoreForm);
      setStoreErrors({});
      setActiveTab("stores");
      await refreshAdminData();
    } catch (error) {
      setErrorMessage(error.message || "Unable to create store.");
    }
  };

  const handleUserChange = (event) => {
    const { name, value } = event.target;

    setNewUser((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleStoreChange = (event) => {
    const { name, value } = event.target;

    setNewStore((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const visibleUsers = users.filter((item) => {
    const matchesName = item.name
      .toLowerCase()
      .includes(userNameQuery.toLowerCase());
    const matchesAddress = (item.address || "")
      .toLowerCase()
      .includes(userAddressQuery.toLowerCase());

    return matchesName && matchesAddress;
  });

  const visibleStores = [...stores]
    .filter((item) => {
      const matchesName = item.name
        .toLowerCase()
        .includes(storeNameQuery.toLowerCase());
      const matchesAddress = (item.address || "")
        .toLowerCase()
        .includes(storeAddressQuery.toLowerCase());

      return matchesName && matchesAddress;
    })
    .sort((a, b) => {
      if (sort === "high") {
        return b.overallRating - a.overallRating;
      }

      if (sort === "low") {
        return a.overallRating - b.overallRating;
      }

      if (sort === "alpha") {
        return a.name.localeCompare(b.name);
      }

      if (sort === "alpha-desc") {
        return b.name.localeCompare(a.name);
      }

      return 0;
    });

  const visibleRatings = ratings.filter((item) => {
    const query = ratingsQuery.toLowerCase();

    return (
      item.storeName.toLowerCase().includes(query) ||
      item.userName.toLowerCase().includes(query) ||
      item.userEmail.toLowerCase().includes(query)
    );
  });

  return (
    <div className="home-container">
      <header>
        <h1>Roxiler Admin Panel</h1>
        <nav className="nav-links">
          <Menu />
        </nav>
      </header>
      <main>
        <div className="menu">
          <button
            className={`menu-button ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <FaHome /> Dashboard
          </button>
          <button
            className={`menu-button ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            <FaUsers /> Users
          </button>
          <button
            className={`menu-button ${activeTab === "stores" ? "active" : ""}`}
            onClick={() => setActiveTab("stores")}
          >
            <FaStore /> Stores
          </button>
          <button
            className={`menu-button ${activeTab === "ratings" ? "active" : ""}`}
            onClick={() => setActiveTab("ratings")}
          >
            <FaStar /> Ratings
          </button>
          <button
            className={`menu-button ${activeTab === "add-user" ? "active" : ""}`}
            onClick={() => setActiveTab("add-user")}
          >
            <RiUserAddFill /> Add User
          </button>
          <button
            className={`menu-button ${activeTab === "add-store" ? "active" : ""}`}
            onClick={() => setActiveTab("add-store")}
          >
            <FaStore /> Add Store
          </button>
        </div>
        <div className="content">
          {successMessage ? <p className="success-banner">{successMessage}</p> : null}
          {errorMessage ? <p className="error">{errorMessage}</p> : null}
          {activeTab === "dashboard" ? (
            <div className="dashboard">
              <h2>Welcome, {user.name}!</h2>
              <p>
                This is your admin dashboard. Here you can manage users, stores,
                and ratings.
              </p>
              <div className="stats">
                <div className="stat-card">
                  <div className="stat-icon-container">
                    <FaUsers className="icon" />
                  </div>
                  <div>
                    <h3>Total Users</h3>
                    <p>{dashboard.stats.totalUsers}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-container">
                    <FaStore className="icon" />
                  </div>
                  <div>
                    <h3>Total Stores</h3>
                    <p>{dashboard.stats.totalStores}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-container">
                    <FaStar className="icon" />
                  </div>
                  <div>
                    <h3>Total Ratings</h3>
                    <p>{dashboard.stats.totalRatings}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon-container">
                    <FiTrendingUp className="icon" />
                  </div>
                  <div>
                    <h3>Average Rating</h3>
                    <p>{dashboard.stats.averageRating}</p>
                  </div>
                </div>
              </div>

              <div className="tables">
                <div className="table-section">
                  <div className="table-header">
                    <h3>Recent Stores</h3>
                    <button type="button" onClick={() => setActiveTab("stores")}>
                      View All
                    </button>
                  </div>
                  <table border="0" className="data-table">
                    <thead>
                      <tr>
                        <th>Store Name</th>
                        <th>Owner</th>
                        <th>Email</th>
                        <th>Overall Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan="4">Loading dashboard...</td>
                        </tr>
                      ) : dashboard.recentStores.length === 0 ? (
                        <tr>
                          <td colSpan="4">No stores available.</td>
                        </tr>
                      ) : (
                        dashboard.recentStores.map((store) => (
                          <tr key={store.id}>
                            <td>{store.name}</td>
                            <td>{store.ownerName || "Unassigned"}</td>
                            <td>{store.email}</td>
                            <td className="td-rating">
                              <Rating
                                value={store.overallRating}
                                precision={1}
                                readOnly
                              />
                              {store.overallRating}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="table-section">
                  <div className="table-header">
                    <h3>Recent Users</h3>
                    <button type="button" onClick={() => setActiveTab("users")}>
                      View All
                    </button>
                  </div>
                  <table border="0" className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        <tr>
                          <td colSpan="4">Loading dashboard...</td>
                        </tr>
                      ) : dashboard.recentUsers.length === 0 ? (
                        <tr>
                          <td colSpan="4">No users available.</td>
                        </tr>
                      ) : (
                        dashboard.recentUsers.map((item) => (
                          <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>{item.email}</td>
                            <td>{item.role.replace("_", " ")}</td>
                            <td>{formatDisplayDate(item.createdAt)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : activeTab === "users" ? (
            <div className="users">
              <div className="search-container">
                <div className="search-section">
                  <label htmlFor="user-search">Search Users</label>
                  <div className="search-input">
                    <input
                      id="user-search"
                      type="text"
                      placeholder="Search user..."
                      value={userNameQuery}
                      onChange={(event) => setUserNameQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
                <div className="search-section">
                  <label htmlFor="user-address-search">Search by address</label>
                  <div className="search-input">
                    <input
                      id="user-address-search"
                      type="text"
                      placeholder="Search address..."
                      value={userAddressQuery}
                      onChange={(event) => setUserAddressQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
              </div>
              <div className="store-list">
                <div className="store-item">
                  <h3>All Users</h3>
                  <p>Total Users: {visibleUsers.length}</p>
                </div>
                <table border="0" className="store-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Address</th>
                      <th>Joined On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="5">Loading users...</td>
                      </tr>
                    ) : visibleUsers.length === 0 ? (
                      <tr>
                        <td colSpan="5">No users found.</td>
                      </tr>
                    ) : (
                      visibleUsers.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.email}</td>
                          <td>{item.role.replace("_", " ")}</td>
                          <td>{item.address || "No address"}</td>
                          <td>{formatDisplayDate(item.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === "stores" ? (
            <div className="stores">
              <div className="search-container">
                <div className="search-section">
                  <label htmlFor="store-search">Search stores</label>
                  <div className="search-input">
                    <input
                      id="store-search"
                      type="text"
                      placeholder="Search stores..."
                      value={storeNameQuery}
                      onChange={(event) => setStoreNameQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
                <div className="search-section">
                  <label htmlFor="store-address-search">Search by address</label>
                  <div className="search-input">
                    <input
                      id="store-address-search"
                      type="text"
                      placeholder="Search address..."
                      value={storeAddressQuery}
                      onChange={(event) => setStoreAddressQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
                <div className="search-section">
                  <label htmlFor="sort">Sort by</label>
                  <div className="search-input">
                    <select
                      name="sort"
                      id="sort"
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                    >
                      <option value="">Default</option>
                      <option value="high">Highest Rated</option>
                      <option value="low">Lowest Rated</option>
                      <option value="alpha">A-Z</option>
                      <option value="alpha-desc">Z-A</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="store-list">
                <div className="store-item">
                  <h3>All Stores</h3>
                  <p>Total Stores: {visibleStores.length}</p>
                </div>
                <table border="0" className="store-table">
                  <thead>
                    <tr>
                      <th>Store Name</th>
                      <th>Address</th>
                      <th>Email</th>
                      <th>Owner</th>
                      <th>Overall Rating</th>
                      <th>Ratings Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="6">Loading stores...</td>
                      </tr>
                    ) : visibleStores.length === 0 ? (
                      <tr>
                        <td colSpan="6">No stores found.</td>
                      </tr>
                    ) : (
                      visibleStores.map((store) => (
                        <tr key={store.id}>
                          <td>{store.name}</td>
                          <td>{store.address}</td>
                          <td>{store.email}</td>
                          <td>{store.ownerName || "Unassigned"}</td>
                          <td className="td-rating">
                            <Rating
                              value={store.overallRating}
                              precision={1}
                              readOnly
                            />
                            {store.overallRating}
                          </td>
                          <td>{store.ratingsCount}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === "ratings" ? (
            <div className="ratings">
              <h2>All Ratings</h2>
              <div className="search-container">
                <div className="search-section">
                  <label htmlFor="ratings-search">Search Ratings</label>
                  <div className="search-input">
                    <input
                      id="ratings-search"
                      type="text"
                      placeholder="Search by store, user, or email..."
                      value={ratingsQuery}
                      onChange={(event) => setRatingsQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
              </div>
              <div className="store-list">
                <div className="store-item">
                  <h3>All Ratings</h3>
                  <p>Total Ratings: {visibleRatings.length}</p>
                </div>
                <table border="0" className="store-table">
                  <thead>
                    <tr>
                      <th>Store Name</th>
                      <th>User Name</th>
                      <th>Email</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="5">Loading ratings...</td>
                      </tr>
                    ) : visibleRatings.length === 0 ? (
                      <tr>
                        <td colSpan="5">No ratings found.</td>
                      </tr>
                    ) : (
                      visibleRatings.map((rating) => (
                        <tr key={rating.id}>
                          <td>{rating.storeName}</td>
                          <td>{rating.userName}</td>
                          <td>{rating.userEmail}</td>
                          <td className="td-rating">
                            <Rating value={rating.rating} precision={1} readOnly />
                            {rating.rating}
                          </td>
                          <td>{formatDisplayDate(rating.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === "add-user" ? (
            <div className="add-user">
              <h2>Add New User</h2>
              <form onSubmit={handleAddUser} className="form-container">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={newUser.name}
                    onChange={handleUserChange}
                    placeholder="Enter full name"
                    maxLength="60"
                    className={userErrors.name ? "input-error" : ""}
                  />
                  <div className="char-counter">{newUser.name.length}/60</div>
                  {userErrors.name ? (
                    <span className="error-message">{userErrors.name}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleUserChange}
                    placeholder="Enter email address"
                    className={userErrors.email ? "input-error" : ""}
                  />
                  {userErrors.email ? (
                    <span className="error-message">{userErrors.email}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <textarea
                    id="address"
                    name="address"
                    value={newUser.address}
                    onChange={handleUserChange}
                    placeholder="Enter address"
                    maxLength="400"
                    rows="3"
                    className={userErrors.address ? "input-error" : ""}
                  />
                  <div className="char-counter">{newUser.address.length}/400</div>
                  {userErrors.address ? (
                    <span className="error-message">{userErrors.address}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={newUser.password}
                    onChange={handleUserChange}
                    placeholder="Enter password"
                    maxLength="16"
                    className={userErrors.password ? "input-error" : ""}
                  />
                  <div className="char-counter">{newUser.password.length}/16</div>
                  {userErrors.password ? (
                    <span className="error-message">{userErrors.password}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={newUser.role}
                    onChange={handleUserChange}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="store_owner">Store Owner</option>
                  </select>
                </div>
                <div className="form-buttons">
                  <button type="submit" className="submit-btn">
                    Add User
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setNewUser(initialUserForm);
                      setUserErrors({});
                      setActiveTab("users");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : activeTab === "add-store" ? (
            <div className="add-store">
              <h2>Add New Store</h2>
              <form onSubmit={handleAddStore} className="form-container">
                <div className="form-group">
                  <label htmlFor="store-name">Store Name</label>
                  <input
                    type="text"
                    id="store-name"
                    name="name"
                    value={newStore.name}
                    onChange={handleStoreChange}
                    placeholder="Enter store name"
                    maxLength="100"
                    className={storeErrors.name ? "input-error" : ""}
                  />
                  <div className="char-counter">{newStore.name.length}/100</div>
                  {storeErrors.name ? (
                    <span className="error-message">{storeErrors.name}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="store-address">Address</label>
                  <textarea
                    id="store-address"
                    name="address"
                    value={newStore.address}
                    onChange={handleStoreChange}
                    placeholder="Enter store address"
                    maxLength="400"
                    rows="3"
                    className={storeErrors.address ? "input-error" : ""}
                  />
                  <div className="char-counter">{newStore.address.length}/400</div>
                  {storeErrors.address ? (
                    <span className="error-message">{storeErrors.address}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="store-email">Store Owner Email</label>
                  <input
                    type="email"
                    id="store-email"
                    name="email"
                    value={newStore.email}
                    onChange={handleStoreChange}
                    placeholder="Enter owner email"
                    className={storeErrors.email ? "input-error" : ""}
                  />
                  {storeErrors.email ? (
                    <span className="error-message">{storeErrors.email}</span>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="store-password">Store Owner Password</label>
                  <input
                    type="password"
                    id="store-password"
                    name="password"
                    value={newStore.password}
                    onChange={handleStoreChange}
                    placeholder="Enter owner password"
                    maxLength="16"
                    className={storeErrors.password ? "input-error" : ""}
                  />
                  <div className="char-counter">{newStore.password.length}/16</div>
                  {storeErrors.password ? (
                    <span className="error-message">{storeErrors.password}</span>
                  ) : null}
                </div>
                <div className="form-buttons">
                  <button type="submit" className="submit-btn">
                    Add Store
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setNewStore(initialStoreForm);
                      setStoreErrors({});
                      setActiveTab("stores");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="default">
              <h2>Welcome</h2>
              <p>Please select a section from the menu.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Admin;
