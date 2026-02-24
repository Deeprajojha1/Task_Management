import { Link, useLocation } from "react-router-dom";
import "./DashboardNav.css";

function DashboardNav({ items }) {
  const location = useLocation();

  return (
    <nav className="dashboard-nav" aria-label="Dashboard Navigation">
      {items.map((item) => {
        const key = `${item.label}-${item.to || item.href}`;
        const isActive = item.to ? location.pathname === item.to : false;

        if (item.to) {
          return (
            <Link
              key={key}
              to={item.to}
              className={isActive ? "dashboard-nav-item nav-active" : "dashboard-nav-item"}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <a key={key} href={item.href} className="dashboard-nav-item">
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

export default DashboardNav;
