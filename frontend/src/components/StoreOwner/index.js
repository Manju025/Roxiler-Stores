import { useEffect, useState } from "react";
import { FaHome, FaStar } from "react-icons/fa";
import { FiTrendingUp } from "react-icons/fi";
import Rating from "@mui/material/Rating";
import Menu from "../../tools/BasicMenu";
import { useAuth } from "../../context/AuthContext";
import {
  fetchStoreOwnerDashboard,
  fetchStoreOwnerRatings,
} from "../../services/api";
import "./StoreOwner.css";

const formatDisplayDate = (date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const sortRatings = (ratings, sortBy) => {
  const sortedRatings = [...ratings];

  switch (sortBy) {
    case "oldest":
      return sortedRatings.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
    case "highest":
      return sortedRatings.sort((a, b) => b.rating - a.rating);
    case "lowest":
      return sortedRatings.sort((a, b) => a.rating - b.rating);
    case "name":
      return sortedRatings.sort((a, b) => a.userName.localeCompare(b.userName));
    case "email":
      return sortedRatings.sort((a, b) => a.userEmail.localeCompare(b.userEmail));
    case "latest":
    default:
      return sortedRatings.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
  }
};

const StoreOwner = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [nameQuery, setNameQuery] = useState("");
  const [emailQuery, setEmailQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [dashboard, setDashboard] = useState({
    stats: {
      averageRating: 0,
      totalRatings: 0,
      totalStores: 0,
    },
    recentRatings: [],
  });
  const [ratings, setRatings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadStoreOwnerData = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const [dashboardResponse, ratingsResponse] = await Promise.all([
          fetchStoreOwnerDashboard(user),
          fetchStoreOwnerRatings(user),
        ]);

        setDashboard({
          stats: dashboardResponse.stats,
          recentRatings: dashboardResponse.recentRatings || [],
        });
        setRatings(ratingsResponse.ratings || []);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load store owner data.");
      } finally {
        setIsLoading(false);
      }
    };

    loadStoreOwnerData();
  }, [user]);

  const filteredRatings = sortRatings(
    ratings.filter((rating) => {
      const matchesName = rating.userName
        .toLowerCase()
        .includes(nameQuery.toLowerCase());
      const matchesEmail = rating.userEmail
        .toLowerCase()
        .includes(emailQuery.toLowerCase());

      return matchesName && matchesEmail;
    }),
    sortBy
  );

  const recentRatings = dashboard.recentRatings || [];

  return (
    <div className="home-container">
      <header>
        <h1>Roxiler Store Owner Panel</h1>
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
            <FaStar /> Ratings Received
          </button>
        </div>

        <div className="content">
          {errorMessage ? <p className="error">{errorMessage}</p> : null}
          {activeTab === "dashboard" ? (
            <div className="dashboard store-owner-dashboard">
              <h2>Welcome, {user.name}!</h2>
              <p className="store-owner-subtitle">
                Track your store performance and review the latest customer
                feedback in one place.
              </p>

              <div className="store-owner-stats">
                <div className="store-owner-stat-card">
                  <div className="store-owner-stat-icon">
                    <FiTrendingUp className="icon" />
                  </div>
                  <div>
                    <h3>Average Rating</h3>
                    <p>{dashboard.stats.averageRating}</p>
                  </div>
                </div>

                <div className="store-owner-stat-card">
                  <div className="store-owner-stat-icon">
                    <FaStar className="icon" />
                  </div>
                  <div>
                    <h3>Total Ratings</h3>
                    <p>{dashboard.stats.totalRatings}</p>
                  </div>
                </div>

                <div className="store-owner-stat-card">
                  <div className="store-owner-stat-icon">
                    <FaHome className="icon" />
                  </div>
                  <div>
                    <h3>Total Stores</h3>
                    <p>{dashboard.stats.totalStores}</p>
                  </div>
                </div>
              </div>

              <div className="store-list">
                <div className="store-item">
                  <h3>Ratings Received</h3>
                  <p>Showing latest 5 entries</p>
                </div>
                <table border="0" className="store-table">
                  <thead>
                    <tr>
                      <th>Store</th>
                      <th>User Name</th>
                      <th>Email</th>
                      <th>Rating</th>
                      <th>Rated On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="5">Loading ratings...</td>
                      </tr>
                    ) : recentRatings.length === 0 ? (
                      <tr>
                        <td colSpan="5">No ratings available yet.</td>
                      </tr>
                    ) : (
                      recentRatings.map((rating) => (
                        <tr key={rating.id}>
                          <td>{rating.storeName}</td>
                          <td>{rating.userName}</td>
                          <td>{rating.userEmail}</td>
                          <td>
                            <div className="store-owner-rating-cell">
                              <Rating
                                value={rating.rating}
                                precision={1}
                                readOnly
                              />
                              <span>{rating.rating}</span>
                            </div>
                          </td>
                          <td>{formatDisplayDate(rating.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="ratings store-owner-ratings">
              <h2>Ratings Received</h2>

              <div className="search-container store-owner-filters">
                <div className="search-section">
                  <label htmlFor="search-name">Search By Name</label>
                  <div className="search-input">
                    <input
                      id="search-name"
                      type="text"
                      placeholder="Search user name..."
                      value={nameQuery}
                      onChange={(event) => setNameQuery(event.target.value)}
                    />
                  </div>
                </div>

                <div className="search-section">
                  <label htmlFor="search-email">Search By Email</label>
                  <div className="search-input">
                    <input
                      id="search-email"
                      type="text"
                      placeholder="Search email..."
                      value={emailQuery}
                      onChange={(event) => setEmailQuery(event.target.value)}
                    />
                  </div>
                </div>

                <div className="search-section">
                  <label htmlFor="rating-sort">Sort By</label>
                  <div className="search-input">
                    <select
                      id="rating-sort"
                      value={sortBy}
                      onChange={(event) => setSortBy(event.target.value)}
                    >
                      <option value="latest">Latest</option>
                      <option value="oldest">Oldest</option>
                      <option value="highest">Highest Rating</option>
                      <option value="lowest">Lowest Rating</option>
                      <option value="name">User Name</option>
                      <option value="email">Email</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="store-list">
                <div className="store-item">
                  <h3>All Ratings</h3>
                  <p>Matched Ratings: {filteredRatings.length}</p>
                </div>

                <table border="0" className="store-table">
                  <thead>
                    <tr>
                      <th>Store</th>
                      <th>User Name</th>
                      <th>Email</th>
                      <th>Rating</th>
                      <th>Rated On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan="5">Loading ratings...</td>
                      </tr>
                    ) : filteredRatings.length > 0 ? (
                      filteredRatings.map((rating) => (
                        <tr key={rating.id}>
                          <td>{rating.storeName}</td>
                          <td>{rating.userName}</td>
                          <td>{rating.userEmail}</td>
                          <td>
                            <div className="store-owner-rating-cell">
                              <Rating
                                value={rating.rating}
                                precision={1}
                                readOnly
                              />
                              <span>{rating.rating}</span>
                            </div>
                          </td>
                          <td>{formatDisplayDate(rating.createdAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="store-owner-empty-state">
                          No ratings found for the current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StoreOwner;
