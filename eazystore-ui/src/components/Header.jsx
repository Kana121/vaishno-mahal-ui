import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingBasket,
  faSun,
  faMoon,
  faAngleDown,
  faBars,
  faTimes
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { selectTotalQuantity } from "../store/cart-slice";
import { selectIsAuthenticated, selectUser, logout } from "../store/auth-slice";
import { toast } from "react-toastify";

export default function Header() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light";
  });

  const [isUserMenuOpen, setUserMenuOpen] = useState(false);
  const [isAdminMenuOpen, setAdminMenuOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const userMenuRef = useRef();
  const navigate = useNavigate();

  const toggleAdminMenu = () => setAdminMenuOpen((prev) => !prev);
  const toggleUserMenu = () => setUserMenuOpen((prev) => !prev);
  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);

  const totalQuantity = useSelector(selectTotalQuantity);
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    setAdminMenuOpen(false);
    setUserMenuOpen(false);

    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
        setAdminMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [theme, location.pathname]);

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === "light" ? "dark" : "light";
      localStorage.setItem("theme", newTheme);
      return newTheme;
    });
  };

  const handleLogout = (e) => {
    e.preventDefault();
    dispatch(logout());
    toast.success("Logged out successfully!");
    navigate("/home");
    setMobileMenuOpen(false);
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinkClass =
      "text-center text-base sm:text-lg font-primary font-semibold text-primary dark:text-light hover:text-dark dark:hover:text-lighter transition-colors duration-200";

  const dropdownLinkClass =
      "block w-full text-left px-4 py-2 text-base sm:text-lg font-primary font-semibold text-primary dark:text-light hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200";

  const mobileMenuLinkClass =
      "block w-full text-left px-6 py-3 text-lg font-primary font-semibold text-primary dark:text-light hover:bg-gray-100 dark:hover:bg-gray-700";

  return (
      <header className="border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 bg-white/80 dark:bg-darkbg/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mx-auto max-w-[1152px] px-4 sm:px-6 py-3">
          {/* Logo */}
          <Link
              to="/"
              className={`${navLinkClass} flex items-center justify-center space-x-2 hover:opacity-80 transition-opacity`}
              aria-label="Vaishno Mahal Home"
          >
            <img
                src="/logo.png"
                alt="Vaishno Mahal Logo"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
            />
            <span className="font-bold text-sm sm:text-base md:text-lg">Vaishno Mahal</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <ul className="flex items-center space-x-2 lg:space-x-4">
              <li>
                <NavLink
                    to="/home"
                    className={({ isActive }) =>
                        isActive
                            ? `text-dark dark:text-lighter font-bold ${navLinkClass}`
                            : navLinkClass
                    }
                    aria-current="page"
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                    to="/about"
                    className={({ isActive }) =>
                        isActive
                            ? `text-dark dark:text-lighter font-bold ${navLinkClass}`
                            : navLinkClass
                    }
                >
                  About
                </NavLink>
              </li>
              <li>
                <NavLink
                    to="/contact"
                    className={({ isActive }) =>
                        isActive
                            ? `text-dark dark:text-lighter font-bold ${navLinkClass}`
                            : navLinkClass
                    }
                >
                  Contact
                </NavLink>
              </li>
              <li>
                {isAuthenticated ? (
                    <div className="relative group" ref={userMenuRef}>
                      <button
                          onClick={toggleUserMenu}
                          className="flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          aria-expanded={isUserMenuOpen}
                          aria-haspopup="true"
                      >
                  <span className={`${navLinkClass} whitespace-nowrap`}>
                    {`Hello ${user.name.split(' ')[0]}`}
                  </span>
                        <FontAwesomeIcon
                            icon={faAngleDown}
                            className={`text-primary dark:text-light w-4 h-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isUserMenuOpen && (
                          <div
                              className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 transition-all duration-200 origin-top-right"
                              role="menu"
                          >
                            <ul className="py-1">
                              <li>
                                <Link
                                    to="/profile"
                                    className={dropdownLinkClass}
                                    role="menuitem"
                                >
                                  Profile
                                </Link>
                              </li>
                              <li>
                                <Link
                                    to="/orders"
                                    className={dropdownLinkClass}
                                    role="menuitem"
                                >
                                  Orders
                                </Link>
                              </li>
                              {isAdmin && (
                                  <li className="relative group">
                                    <button
                                        onClick={toggleAdminMenu}
                                        className={`${dropdownLinkClass} flex items-center justify-between w-full`}
                                        aria-expanded={isAdminMenuOpen}
                                    >
                                      <span>Admin</span>
                                      <FontAwesomeIcon
                                          icon={faAngleDown}
                                          className={`transition-transform duration-200 ${isAdminMenuOpen ? 'rotate-180' : ''}`}
                                      />
                                    </button>
                                    {isAdminMenuOpen && (
                                        <ul
                                            className="ml-2 mt-1 bg-white dark:bg-gray-800 border-l-2 border-gray-200 dark:border-gray-700"
                                            role="menu"
                                        >
                                          <li>
                                            <Link
                                                to="/admin/orders"
                                                className={dropdownLinkClass}
                                                role="menuitem"
                                            >
                                              Manage Orders
                                            </Link>
                                          </li>
                                          <li>
                                            <Link
                                                to="/admin/messages"
                                                className={dropdownLinkClass}
                                                role="menuitem"
                                            >
                                              Messages
                                            </Link>
                                          </li>
                                        </ul>
                                    )}
                                  </li>
                              )}
                              <li className="border-t border-gray-100 dark:border-gray-700">
                                <Link
                                    to="/home"
                                    onClick={handleLogout}
                                    className={`${dropdownLinkClass} text-red-600 dark:text-red-400`}
                                    role="menuitem"
                                >
                                  Logout
                                </Link>
                              </li>
                            </ul>
                          </div>
                      )}
                    </div>
                ) : (
                    <NavLink
                        to="/login"
                        className={({ isActive }) =>
                            isActive
                                ? `text-dark dark:text-lighter font-bold ${navLinkClass}`
                                : navLinkClass
                        }
                    >
                      Login
                    </NavLink>
                )}
              </li>
              <li>
                <Link
                    to="/cart"
                    className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Shopping Cart"
                >
                  <FontAwesomeIcon
                      icon={faShoppingBasket}
                      className="text-primary dark:text-light w-5 h-5"
                  />
                  {totalQuantity > 0 && (
                      <div className="absolute -top-1 -right-1 text-xs bg-yellow-400 text-black font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {totalQuantity}
                      </div>
                  )}
                </Link>
              </li>
              <li>
                <button
                    className="flex items-center justify-center p-2 w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Toggle theme"
                    onClick={toggleTheme}
                >
                  <FontAwesomeIcon
                      icon={theme === "dark" ? faMoon : faSun}
                      className="w-4 h-4 dark:text-light text-primary"
                  />
                </button>
              </li>
            </ul>
          </nav>

          {/* Mobile Navigation */}
          <div className="flex md:hidden items-center space-x-3">
            <Link
                to="/cart"
                className="relative p-2"
                aria-label="Shopping Cart"
            >
              <FontAwesomeIcon
                  icon={faShoppingBasket}
                  className="text-primary dark:text-light w-5 h-5"
              />
              {totalQuantity > 0 && (
                  <div className="absolute -top-1 -right-1 text-xs bg-yellow-400 text-black font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalQuantity}
                  </div>
              )}
            </Link>

            <button
                className="flex items-center justify-center p-2 w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle theme"
                onClick={toggleTheme}
            >
              <FontAwesomeIcon
                  icon={theme === "dark" ? faMoon : faSun}
                  className="w-4 h-4 dark:text-light text-primary"
              />
            </button>

            <button
                className="flex items-center justify-center p-2 w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle menu"
                onClick={toggleMobileMenu}
                aria-expanded={isMobileMenuOpen}
            >
              <FontAwesomeIcon
                  icon={isMobileMenuOpen ? faTimes : faBars}
                  className="w-5 h-5 dark:text-light text-primary"
              />
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
              <div className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={toggleMobileMenu}>
                <div
                    className="absolute top-16 right-4 w-72 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-fade-in"
                    onClick={(e) => e.stopPropagation()}
                >
                  <ul className="py-2">
                    <li>
                      <NavLink
                          to="/home"
                          className={({ isActive }) =>
                              isActive
                                  ? `${mobileMenuLinkClass} bg-gray-100 dark:bg-gray-700`
                                  : mobileMenuLinkClass
                          }
                          onClick={toggleMobileMenu}
                      >
                        Home
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                          to="/about"
                          className={({ isActive }) =>
                              isActive
                                  ? `${mobileMenuLinkClass} bg-gray-100 dark:bg-gray-700`
                                  : mobileMenuLinkClass
                          }
                          onClick={toggleMobileMenu}
                      >
                        About
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                          to="/contact"
                          className={({ isActive }) =>
                              isActive
                                  ? `${mobileMenuLinkClass} bg-gray-100 dark:bg-gray-700`
                                  : mobileMenuLinkClass
                          }
                          onClick={toggleMobileMenu}
                      >
                        Contact
                      </NavLink>
                    </li>
                    {isAuthenticated ? (
                        <>
                          <li>
                            <Link
                                to="/profile"
                                className={mobileMenuLinkClass}
                                onClick={toggleMobileMenu}
                            >
                              Profile
                            </Link>
                          </li>
                          <li>
                            <Link
                                to="/orders"
                                className={mobileMenuLinkClass}
                                onClick={toggleMobileMenu}
                            >
                              Orders
                            </Link>
                          </li>
                          {isAdmin && (
                              <>
                                <li>
                                  <Link
                                      to="/admin/orders"
                                      className={mobileMenuLinkClass}
                                      onClick={toggleMobileMenu}
                                  >
                                    Admin Orders
                                  </Link>
                                </li>
                                <li>
                                  <Link
                                      to="/admin/messages"
                                      className={mobileMenuLinkClass}
                                      onClick={toggleMobileMenu}
                                  >
                                    Admin Messages
                                  </Link>
                                </li>
                              </>
                          )}
                          <li className="border-t border-gray-200 dark:border-gray-700 mt-2">
                            <Link
                                to="/home"
                                onClick={(e) => {
                                  handleLogout(e);
                                  toggleMobileMenu();
                                }}
                                className={`${mobileMenuLinkClass} text-red-600 dark:text-red-400`}
                            >
                              Logout
                            </Link>
                          </li>
                        </>
                    ) : (
                        <li>
                          <NavLink
                              to="/login"
                              className={({ isActive }) =>
                                  isActive
                                      ? `${mobileMenuLinkClass} bg-gray-100 dark:bg-gray-700`
                                      : mobileMenuLinkClass
                              }
                              onClick={toggleMobileMenu}
                          >
                            Login
                          </NavLink>
                        </li>
                    )}
                  </ul>
                </div>
              </div>
          )}
        </div>
      </header>
  );
}
