import { useEffect, useState } from "react";
import { FaHome, FaStar } from "react-icons/fa";
import Rating from "@mui/material/Rating";
import Menu from "../../tools/BasicMenu";
import { useAuth } from "../../context/AuthContext";
import { fetchStores, updateStoreRating } from "../../services/api";
import "./Home.css";

const Home = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [editedRatings, setEditedRatings] = useState({});
  const [sort, setSort] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [storesList, setStoresList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const loadStores = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const response = await fetchStores(user);
        setStoresList(response.stores || []);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load stores.");
      } finally {
        setIsLoading(false);
      }
    };

    loadStores();
  }, [user]);

  const handleRatingEdit = (id) => {
    setEditingStoreId(id);
    setSuccessMessage("");
    const store = storesList.find((item) => item.id === id);

    if (store) {
      setEditedRatings((previous) => ({
        ...previous,
        [id]: store.userRating || 0,
      }));
    }
  };

  const handleRatingSave = async (id) => {
    try {
      setErrorMessage("");
      setSuccessMessage("");
      const response = await updateStoreRating(id, editedRatings[id] || 0, user);

      setStoresList((previousStores) =>
        previousStores.map((store) =>
          store.id === id ? response.store : store
        )
      );
      setEditingStoreId(null);
      setSuccessMessage(response.message);
    } catch (error) {
      setErrorMessage(error.message || "Unable to save rating.");
    }
  };

  const handleRatingChange = (id, newValue) => {
    setEditedRatings((previous) => ({
      ...previous,
      [id]: newValue || 0,
    }));
  };

  const handleCancel = () => {
    setEditingStoreId(null);
    setEditedRatings({});
  };

  const visibleStores = [...storesList]
    .filter((store) => {
      const matchesName = store.name
        .toLowerCase()
        .includes(nameQuery.toLowerCase());
      const matchesAddress = (store.address || "")
        .toLowerCase()
        .includes(addressQuery.toLowerCase());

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

  const ratedStores = visibleStores.filter((store) => store.userRating > 0);

  return (
    <div className="home-container">
      <header>
        <h1>Roxiler</h1>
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
            className={`menu-button ${activeTab === "ratings" ? "active" : ""}`}
            onClick={() => setActiveTab("ratings")}
          >
            <FaStar /> View Ratings
          </button>
        </div>
        <div className="content">
          {activeTab === "dashboard" ? (
            <div className="dashboard">
              <h2>Welcome, {user.name}!</h2>
              {successMessage ? <p className="success-banner">{successMessage}</p> : null}
              {errorMessage ? <p className="error">{errorMessage}</p> : null}
              <div className="search-container">
                <div className="search-section">
                  <label htmlFor="search">Search stores</label>
                  <div className="search-input">
                    <input
                      id="search"
                      type="text"
                      placeholder="Search stores..."
                      value={nameQuery}
                      onChange={(event) => setNameQuery(event.target.value)}
                    />
                    <button type="button">Search</button>
                  </div>
                </div>
                <div className="search-section">
                  <label htmlFor="address-search">Search by address</label>
                  <div className="search-input">
                    <input
                      id="address-search"
                      type="text"
                      placeholder="Search address..."
                      value={addressQuery}
                      onChange={(event) => setAddressQuery(event.target.value)}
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
                      <th>Overall Rating</th>
                      <th>Your Rating</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="5">Loading stores...</td>
                      </tr>
                    ) : visibleStores.length === 0 ? (
                      <tr>
                        <td colSpan="5">No stores match the current filters.</td>
                      </tr>
                    ) : (
                      visibleStores.map((store) => (
                        <tr key={store.id}>
                          <td>{store.name}</td>
                          <td>{store.address}</td>
                          <td>
                            <div className="rating-display">
                              <Rating
                                value={store.overallRating}
                                precision={1}
                                readOnly
                              />
                              <span className="rating-value">
                                {store.overallRating}
                              </span>
                            </div>
                          </td>
                          <td>
                            {editingStoreId === store.id ? (
                              <div className="rating-edit-container">
                                <Rating
                                  value={editedRatings[store.id] || 0}
                                  precision={1}
                                  onChange={(_event, newValue) =>
                                    handleRatingChange(store.id, newValue)
                                  }
                                />
                                <span className="rating-value">
                                  {editedRatings[store.id] || 0}
                                </span>
                              </div>
                            ) : store.userRating === 0 ? (
                              "Not Rated"
                            ) : (
                              <div className="rating-display">
                                <Rating
                                  value={store.userRating}
                                  precision={1}
                                  readOnly
                                />
                                <span className="rating-value">
                                  {store.userRating}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="action-cell">
                            {editingStoreId === store.id ? (
                              <div className="action-buttons">
                                <button
                                  className="save-btn"
                                  type="button"
                                  onClick={() => handleRatingSave(store.id)}
                                >
                                  Save
                                </button>
                                <button
                                  className="cancel-btn"
                                  type="button"
                                  onClick={handleCancel}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : store.userRating === 0 ? (
                              <button
                                className="rate-btn"
                                type="button"
                                onClick={() => handleRatingEdit(store.id)}
                              >
                                Rate
                              </button>
                            ) : (
                              <button
                                className="edit-btn"
                                type="button"
                                onClick={() => handleRatingEdit(store.id)}
                              >
                                Edit Rating
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="ratings">
              <h2>View Ratings</h2>
              {successMessage ? <p className="success-banner">{successMessage}</p> : null}
              {errorMessage ? <p className="error">{errorMessage}</p> : null}
              <div className="store-list">
                <div className="store-item">
                  <h3>Your Ratings</h3>
                  <p>Total Rated Stores: {ratedStores.length}</p>
                </div>
                {ratedStores.length > 0 ? (
                  <table border="0" className="store-table">
                    <thead>
                      <tr>
                        <th>Store Name</th>
                        <th>Address</th>
                        <th>Overall Rating</th>
                        <th>Your Rating</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ratedStores.map((store) => (
                        <tr key={store.id}>
                          <td>{store.name}</td>
                          <td>{store.address}</td>
                          <td>
                            <div className="rating-display">
                              <Rating
                                value={store.overallRating}
                                precision={1}
                                readOnly
                              />
                              <span className="rating-value">
                                {store.overallRating}
                              </span>
                            </div>
                          </td>
                          <td>
                            {editingStoreId === store.id ? (
                              <div className="rating-edit-container">
                                <Rating
                                  value={editedRatings[store.id] || 0}
                                  precision={1}
                                  onChange={(_event, newValue) =>
                                    handleRatingChange(store.id, newValue)
                                  }
                                />
                                <span className="rating-value">
                                  {editedRatings[store.id] || 0}
                                </span>
                              </div>
                            ) : (
                              <div className="rating-display">
                                <Rating
                                  value={store.userRating}
                                  precision={1}
                                  readOnly
                                />
                                <span className="rating-value">
                                  {store.userRating}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="action-cell">
                            {editingStoreId === store.id ? (
                              <div className="action-buttons">
                                <button
                                  className="save-btn"
                                  type="button"
                                  onClick={() => handleRatingSave(store.id)}
                                >
                                  Save
                                </button>
                                <button
                                  className="cancel-btn"
                                  type="button"
                                  onClick={handleCancel}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                className="edit-btn"
                                type="button"
                                onClick={() => handleRatingEdit(store.id)}
                              >
                                Edit Rating
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="no-ratings">
                    <p>You haven&apos;t rated any stores yet. Go to Dashboard to rate stores.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Home;
