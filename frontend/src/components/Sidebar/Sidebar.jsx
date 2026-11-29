import { NavLink } from "react-router-dom";
import { HomeIcon, UploadCloudIcon, GridIcon, ChartIcon, LightbulbIcon, HeartIcon, UserIcon } from "../../assets/svgs";
import "./Sidebar.css";

// Menu items shown on every signed-in page
const sidebarLinks = [
  { to: "/home", icon: HomeIcon, label: "Home" },
  { to: "/upload", icon: UploadCloudIcon, label: "Upload Outfit" },
  { to: "/fits", icon: GridIcon, label: "My Fits" },
  // { to: "/analysis", icon: ChartIcon, label: "Style Analysis" },
  // { to: "/tips", icon: LightbulbIcon, label: "Weekly Tips" },
  { to: "/favorites", icon: HeartIcon, label: "Favorites" },
  // { to: "/profile", icon: UserIcon, label: "Profile" },
];

const getLinkClass = ({ isActive }) =>
  `app-sidebar-link ${isActive ? "active" : ""}`;

// Hidden on phones: the same pages open from the header icon there
const Sidebar = () => (
  <aside className="app-sidebar">
    <p className="app-sidebar-title">YOUR STYLE SPACE</p>

    {sidebarLinks.map((link) => (
      <NavLink key={link.to} to={link.to} className={getLinkClass}>
        <span className="app-sidebar-icon">
          <link.icon size={20} />
        </span>
        {link.label}
      </NavLink>
    ))}
  </aside>
);

export default Sidebar;
