import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEdit,
  faTrash,
  faSearch,
  faUserPlus,
  faUserShield,
  faUser,
  faBan,
  faCheckCircle,
  faPhone,
  faMapMarkerAlt
} from '@fortawesome/free-solid-svg-icons';
import { useLoaderData } from 'react-router-dom';
import PageTitle from '../PageTitle';
import apiClient from '../../api/apiClient';
import { toast } from 'react-toastify';

export async function usersLoader() {
  try {
    const response = await apiClient.get('/admin/users');
    return response.data;
  } catch (error) {
    console.error('Failed to load users:', error);
    toast.error('Failed to load users');
    return [];
  }
}

const UsersList = () => {
  const users = useLoaderData() || [];
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [expandedUser, setExpandedUser] = useState(null);

  const toggleUserDetails = (userId) => {
    setExpandedUser(expandedUser === userId ? null : userId);
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await apiClient.delete(`/admin/users/${userId}`);
        toast.success('User deleted successfully');
        window.location.reload();
      } catch (error) {
        console.error('Failed to delete user:', error);
        toast.error('Failed to delete user');
      }
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      await apiClient.patch(`/admin/users/${userId}/status`, {
        enabled: !currentStatus
      });
      toast.success(`User ${!currentStatus ? 'enabled' : 'disabled'} successfully`);
      window.location.reload();
    } catch (error) {
      console.error('Failed to update user status:', error);
      toast.error('Failed to update user status');
    }
  };

  // Filter users based on search and role filter
  const filteredUsers = users
      .filter(user => {
        const matchesSearch =
            user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.name?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = roleFilter === 'all' ||
            (roleFilter === 'admin'
                ? user.roles === 'ADMIN'
                : user.roles === 'USER');

        return matchesSearch && matchesRole;
      })
      .map(user => ({
        ...user,
        isAdmin: (user.roles || '').toUpperCase() === 'ADMIN',
        firstName: user.name ? user.name.split(' ')[0] : 'User',
        lastName: user.name ? user.name.split(' ').slice(1).join(' ') : ''
      }));

  return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <PageTitle title="Users Management" />
          <Link
              to="/admin/users/new"
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors"
          >
            <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
            Add User
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
              </div>
              <input
                  type="text"
                  placeholder="Search users..."
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <select
                  className="px-4 py-2 rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                      <React.Fragment key={user.userId}>
                        <tr
                            className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                            onClick={() => toggleUserDetails(user.userId)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <FontAwesomeIcon
                                    icon={user.isAdmin ? faUserShield : faUser}
                                    className={`h-5 w-5 ${user.isAdmin ? 'text-blue-500' : 'text-gray-500'}`}
                                />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {user.name}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-white">
                              <div className="flex items-center">
                                <FontAwesomeIcon icon={faPhone} className="mr-2 text-gray-400" />
                                {user.mobileNumber || 'N/A'}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.isAdmin
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                        }`}>
                          {user.roles}
                        </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                            <Link
                                to={`/admin/users/edit/${user.userId}`}
                                className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                                title="Edit User"
                                onClick={(e) => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faEdit} className="mr-1" />
                            </Link>
                            <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(user.userId);
                                }}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                title="Delete User"
                                disabled={user.isAdmin}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                        {expandedUser === user.userId && (
                            <tr className="bg-gray-50 dark:bg-gray-800">
                              <td colSpan="4" className="px-6 py-4">
                                <div className="pl-14">
                                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Address:</h4>
                                  {user.address ? (
                                      <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                                        <div className="flex items-start">
                                          <FontAwesomeIcon icon={faMapMarkerAlt} className="mt-1 mr-2 text-gray-400" />
                                          <div>
                                            <div>{user.address.street}</div>
                                            <div>{user.address.city}, {user.address.state} {user.address.postalCode}</div>
                                            <div>{user.address.country}</div>
                                          </div>
                                        </div>
                                      </div>
                                  ) : (
                                      <p className="text-sm text-gray-500 dark:text-gray-400">No address provided</p>
                                  )}
                                </div>
                              </td>
                            </tr>
                        )}
                      </React.Fragment>
                  ))
              ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      No users found
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
};

export default UsersList;