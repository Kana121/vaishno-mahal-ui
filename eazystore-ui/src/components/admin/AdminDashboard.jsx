import { useState, useEffect } from 'react';
import { useLoaderData, Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import apiClient from '../../api/apiClient';
import { toast } from 'react-toastify';
import {

  faDollarSign,
  faBoxOpen,
  faUsers,
  faArrowUp,
  faArrowDown,
  faArrowRight,
  faClock,
  faCheckCircle,
  faExclamationTriangle,
  faExchangeAlt,
  faUserPlus,
  faBoxes,
  faShoppingBag,
  faBox,
  faEnvelope,
  faSyncAlt
} from '@fortawesome/free-solid-svg-icons';

// Simple bar chart component
const BarChart = ({ data, color }) => {
  const maxValue = Math.max(...data.map(item => item.value));

  return (
      <div className="flex items-end h-32 mt-6 space-x-1">
        {data.map((item, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                  className="w-full rounded-t-sm"
                  style={{
                    height: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: color,
                    minHeight: '2px',
                    opacity: 0.7
                  }}
                  title={`${item.label}: ${item.value}`}
              />
              <span className="text-xs text-gray-500 mt-1">{item.label}</span>
            </div>
        ))}
      </div>
  );
};

// Stat card component
const StatCard = ({ title, value, icon, color, link, trend, trendValue, isLoading }) => {
  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-gray-500'
  };

  const trendIcons = {
    up: faArrowUp,
    down: faArrowDown,
    neutral: faArrowRight
  };

  return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 transition-all hover:shadow-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            {isLoading ? (
                <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded mt-2 animate-pulse"></div>
            ) : (
                <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </p>
            )}

            {trend && (
                <div className={`mt-2 text-sm ${trendColors[trend]}`}>
                  <FontAwesomeIcon icon={trendIcons[trend]} className="mr-1" />
                  {trendValue}% from last week
                </div>
            )}
          </div>
          <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
            <FontAwesomeIcon icon={icon} className={`w-6 h-6 ${color}`} />
          </div>
        </div>

        {link && (
            <div className="mt-4">
              <Link
                  to={link}
                  className="inline-flex items-center text-sm font-medium text-primary hover:text-primary-dark dark:text-light dark:hover:text-primary-lighter transition-colors"
              >
                View all <FontAwesomeIcon icon={faArrowRight} className="ml-1 text-xs" />
              </Link>
            </div>
        )}
      </div>
  );
};

// Status indicator component
const StatusIndicator = ({ status, text }) => {
  const statusConfig = {
    pending: {
      icon: faClock,
      color: 'text-yellow-500',
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      text: 'Pending'
    },
    completed: {
      icon: faCheckCircle,
      color: 'text-green-500',
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'Completed'
    },
    cancelled: {
      icon: faExclamationTriangle,
      color: 'text-red-500',
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'Cancelled'
    },
    processing: {
      icon: faExchangeAlt,
      color: 'text-blue-500',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      text: 'Processing'
    }
  };

  const config = statusConfig[status.toLowerCase()] || statusConfig.pending;

  return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
      <FontAwesomeIcon icon={config.icon} className="mr-1.5 h-3 w-3" />
        {text || config.text}
    </span>
  );
};

// Recent activity item component
const ActivityItem = ({ type, title, description, time, status }) => {
  const icons = {
    order: faShoppingBag,
    user: faUserPlus,
    product: faBoxes
  };

  const iconColors = {
    order: 'text-blue-500',
    user: 'text-purple-500',
    product: 'text-green-500'
  };

  return (
      <div className="relative pb-8">
        <div className="relative flex items-start space-x-3">
          <div className="relative">
            <div className={`h-8 w-8 rounded-full ${iconColors[type]} bg-opacity-20 flex items-center justify-center`}>
              <FontAwesomeIcon icon={icons[type] || faBoxOpen} className="h-4 w-4" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {title}
              </p>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {description}
            </p>
            {status && (
                <div className="mt-1">
                  <StatusIndicator status={status} />
                </div>
            )}
          </div>
        </div>
      </div>
  );
};

// Recent orders component
const RecentOrders = ({ orders }) => {
  if (!orders || orders.length === 0) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No recent orders found.</p>
          </div>
        </div>
    );
  }

  return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Action
              </th>
            </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    #{order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {order.customerName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {new Date(order.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    ${order.amount?.toFixed(2) || '0.00'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    <StatusIndicator status={order.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                        to={`/admin/orders/${order.id}`}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View
                    </Link>
                  </td>
                </tr>
            ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <Link
              to="/admin/orders"
              className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View all orders →
          </Link>
        </div>
      </div>
  );
};

// Page title component
const PageTitle = ({ title }) => (
    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
);

// Mock data generator for development
const generateChartData = () => {
  const data = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sales: Math.floor(Math.random() * 1000) + 500,
      orders: Math.floor(Math.random() * 50) + 10
    });
  }

  return data;
};

// Sample data for development
const sampleData = {
  orders: {
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0,
    weeklyChange: 0
  },
  products: 0,
  users: 0,
  recentOrders: [],
  recentActivity: [],
  chartData: []
};

export async function adminDashboardLoader() {
  try {
    // Fetch all data in parallel
    const [ordersRes, productsRes, usersRes, recentOrdersRes, activityRes] = await Promise.allSettled([
      apiClient.get('/api/admin/orders/summary'),
      apiClient.get('/api/admin/products/count'),
      apiClient.get('/api/admin/users/count'),
      apiClient.get('/api/admin/orders/recent?limit=5'),
      apiClient.get('/api/admin/activity?limit=5')
    ]);
    
    // Process responses
    const orders = ordersRes.status === 'fulfilled' ? 
      ordersRes.value.data : 
      { total: 0, pending: 0, completed: 0, revenue: 0, weeklyChange: 0 };
      
    const products = productsRes.status === 'fulfilled' ? 
      productsRes.value.data.count : 0;
      
    const users = usersRes.status === 'fulfilled' ? 
      usersRes.value.data.count : 0;
      
    const recentOrders = recentOrdersRes.status === 'fulfilled' ? 
      recentOrdersRes.value.data : [];
      
    const recentActivity = activityRes.status === 'fulfilled' ? 
      activityRes.value.data : [];
    
    return {
      orders,
      products,
      users,
      recentOrders,
      recentActivity,
      chartData: generateChartData()
    };
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    toast.error('Failed to load dashboard data');
    return sampleData;
  }
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState(sampleData);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get('/api/admin/dashboard');
        setData({
          ...response.data,
          chartData: generateChartData()
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary dark:border-light"></div>
        </div>
    );
  }

  // Prepare chart data
  const salesChartData = data.chartData?.map(item => ({
    label: item.date,
    value: item.sales
  })) || [];
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0);
  };
  
  // Handle refresh
  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/api/admin/dashboard');
      setData({
        ...response.data,
        chartData: generateChartData()
      });
      toast.success('Dashboard data refreshed');
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      toast.error('Failed to refresh dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <PageTitle title="Dashboard" />
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600"
          >
            <FontAwesomeIcon icon={faSyncAlt} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
              title="Total Orders"
              value={data.orders?.total || 0}
              icon={faShoppingBag}
              color="text-blue-500"
              trend={data.orders?.weeklyChange >= 0 ? 'up' : 'down'}
              trendValue={Math.abs(data.orders?.weeklyChange || 0)}
              isLoading={isLoading}
          />
          <StatCard
              title="Total Revenue"
              value={data.orders?.revenue || 0}
              icon={faDollarSign}
              color="text-green-500"
              trend={data.orders?.weeklyChange >= 0 ? 'up' : 'down'}
              trendValue={Math.abs(data.orders?.weeklyChange || 0)}
              isLoading={isLoading}
          />
          <StatCard
              title="Total Users"
              value={data.users || 0}
              icon={faUsers}
              color="text-purple-500"
              trend="up"
              trendValue={5.7}
              isLoading={isLoading}
          />
          <StatCard
              title="Total Products"
              value={data.products || 0}
              icon={faBox}
              color="text-yellow-500"
              trend="up"
              trendValue={2.3}
              isLoading={isLoading}
          />
        </div>

        {/* Charts and Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Sales Overview</h3>
            <BarChart
                data={salesChartData}
                color="#3B82F6" // blue-500
            />
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                    to="/admin/products/new"
                    className="block w-full px-4 py-2 text-center bg-primary text-white rounded-md hover:bg-primary-dark transition-colors"
                >
                  Add New Product
                </Link>
                <Link
                    to="/admin/users/new"
                    className="block w-full px-4 py-2 text-center bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600 transition-colors"
                >
                  Add New User
                </Link>
                <Link
                    to="/admin/messages"
                    className="flex items-center justify-center px-4 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="mr-2" />
                  View Messages
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="mt-6">
          <RecentOrders orders={data.recentOrders || []} />
        </div>
      </div>
  );
};

export default AdminDashboard;