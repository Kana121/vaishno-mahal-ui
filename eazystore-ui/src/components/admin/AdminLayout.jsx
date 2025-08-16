import { useState, useEffect } from 'react';
import { Outlet, useLocation, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faSignOutAlt,
    faBars,
    faTimes,
    faTachometerAlt,
    faShoppingBag,
    faEnvelope,
    faBox,
    faUsers,
    faCog
} from '@fortawesome/free-solid-svg-icons';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/auth-slice';
import { toast } from 'react-toastify';

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const location = useLocation();
    const dispatch = useDispatch();

    // Helper function to get page title based on current route
    const getPageTitle = (pathname) => {
        const pathParts = pathname.split('/').filter(Boolean);
        if (pathParts.length <= 1) return 'Dashboard';

        const page = pathParts[1] || 'dashboard';
        switch (page) {
            case 'orders':
                return 'Orders Management';
            case 'products':
                return pathParts.length > 2
                    ? (pathParts[2] === 'new' ? 'Add New Product' : 'Edit Product')
                    : 'Products Management';
            case 'users':
                return pathParts.length > 2
                    ? (pathParts[2] === 'new' ? 'Add New User' : 'Edit User')
                    : 'Users Management';
            case 'messages':
                return 'Customer Messages';
            default:
                return page.charAt(0).toUpperCase() + page.slice(1);
        }
    };

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            setIsSidebarOpen(!mobile);
        };

        handleResize(); // run on mount
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Successfully logged out');
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden">
            {/* Mobile sidebar backdrop */}
            {isSidebarOpen && isMobile && (
                <div
                    className="fixed inset-0 z-20 bg-black bg-opacity-50 md:hidden"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-800 text-white transform transition-transform duration-200 ease-in-out overflow-y-auto
                    ${isSidebarOpen || !isMobile ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex items-center justify-center h-16 bg-gray-900 sticky top-0">
                    <h1 className="text-xl font-bold">Admin Panel</h1>
                </div>

                <nav className="mt-2">
                    <div className="px-6 py-3 text-gray-400 text-xs font-medium uppercase tracking-wider">
                        Main
                    </div>

                    <NavLink
                        to="/admin"
                        end
                        className={({ isActive }) => `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                            isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <FontAwesomeIcon icon={faTachometerAlt} className="w-5 h-5 mr-3 text-gray-400" />
                        <span>Dashboard</span>
                    </NavLink>

                    <div className="px-6 py-3 text-gray-400 text-xs font-medium uppercase tracking-wider mt-4">
                        E-commerce
                    </div>

                    <NavLink
                        to="/admin/orders"
                        className={({ isActive }) => `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                            isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <FontAwesomeIcon icon={faShoppingBag} className="w-5 h-5 mr-3 text-blue-400" />
                        <span>Orders</span>
                    </NavLink>

                    <NavLink
                        to="/admin/products"
                        className={({ isActive }) => `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                            isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <FontAwesomeIcon icon={faBox} className="w-5 h-5 mr-3 text-green-400" />
                        <span>Products</span>
                    </NavLink>

                    <div className="px-6 py-3 text-gray-400 text-xs font-medium uppercase tracking-wider mt-4">
                        Users & Communication
                    </div>

                    <NavLink
                        to="/admin/users"
                        className={({ isActive }) => `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                            isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <FontAwesomeIcon icon={faUsers} className="w-5 h-5 mr-3 text-purple-400" />
                        <span>Users</span>
                    </NavLink>

                    <NavLink
                        to="/admin/messages"
                        className={({ isActive }) => `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                            isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <FontAwesomeIcon icon={faEnvelope} className="w-5 h-5 mr-3 text-yellow-400" />
                        <span>Messages</span>
                    </NavLink>

                    <div className="px-6 py-3 text-gray-400 text-xs font-medium uppercase tracking-wider mt-4">
                        Settings
                    </div>

                    <a
                        href="#"
                        className="flex items-center px-6 py-3 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                    >
                        <FontAwesomeIcon icon={faCog} className="w-5 h-5 mr-3 text-gray-400" />
                        <span>Settings</span>
                    </a>
                </nav>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden ml-0 md:ml-64">
                <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-20">
                    <div className="px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
                        <div className="flex items-center">
                            <button
                                onClick={toggleSidebar}
                                className="md:hidden text-gray-500 hover:text-gray-600 dark:text-gray-300 dark:hover:text-white focus:outline-none mr-4"
                            >
                                <FontAwesomeIcon icon={isSidebarOpen ? faTimes : faBars} className="h-5 w-5" />
                            </button>
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                                {getPageTitle(location.pathname)}
                            </h2>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={handleLogout}
                                className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white flex items-center text-sm font-medium px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <FontAwesomeIcon icon={faSignOutAlt} className="mr-2" />
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
                    <div className="max-w-7xl mx-auto w-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;