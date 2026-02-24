import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import "./PageNotFound.css";

function PageNotFound() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const goToPath = isAuthenticated
    ? user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/employee/dashboard"
    : "/login";

  return (
    <section className="not-found-page">
      <div className="not-found-card">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The route you entered is invalid. Please go back to a valid page.</p>
        <Link to={goToPath} className="not-found-btn">
          Go Back
        </Link>
      </div>
    </section>
  );
}

export default PageNotFound;
