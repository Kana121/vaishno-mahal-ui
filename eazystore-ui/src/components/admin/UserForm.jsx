import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLoaderData } from 'react-router-dom';
import { Form, useSubmit, useNavigation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faSave, 
  faSpinner, 
  faUserShield, 
  faUser,
  faEnvelope,
  faLock,
  faUserEdit
} from '@fortawesome/free-solid-svg-icons';
import apiClient from '../../api/apiClient';
import { toast } from 'react-toastify';

export async function userLoader({ params }) {
  if (!params.id || params.id === 'new') return null;
  
  try {
    const response = await apiClient.get(`/admin/users/${params.id}`);
    return response.data;
  } catch (error) {
    console.error('Failed to load user:', error);
    toast.error('Failed to load user data');
    return null;
  }
}

const UserForm = () => {
  const navigate = useNavigate();
  const submit = useSubmit();
  const navigation = useNavigation();
  const { id } = useParams();
  const isEditing = id && id !== 'new';
  const existingUser = useLoaderData();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    roles: ['ROLE_USER'],
    enabled: true
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Load existing user data if editing
  useEffect(() => {
    if (isEditing && existingUser) {
      setFormData({
        firstName: existingUser.firstName || '',
        lastName: existingUser.lastName || '',
        email: existingUser.email || '',
        password: '', // Don't load password
        confirmPassword: '',
        roles: existingUser.roles || ['ROLE_USER'],
        enabled: existingUser.enabled !== undefined ? existingUser.enabled : true
      });
    }
    setIsLoading(false);
  }, [isEditing, existingUser]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      if (name === 'role') {
        setFormData(prev => ({
          ...prev,
          roles: checked 
            ? [...prev.roles, value]
            : prev.roles.filter(role => role !== value)
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: checked
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!isEditing || formData.password) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
      
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const userData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      roles: formData.roles,
      enabled: formData.enabled
    };
    
    // Only include password if it's provided (for new users or when changing password)
    if (formData.password) {
      userData.password = formData.password;
    }

    try {
      if (isEditing) {
        await apiClient.put(`/admin/users/${id}`, userData);
        toast.success('User updated successfully');
      } else {
        await apiClient.post('/admin/users', userData);
        toast.success('User created successfully');
      }
      navigate('/admin/users');
    } catch (error) {
      console.error('Error saving user:', error);
      const errorMessage = error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} user`;
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary dark:border-light"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          Back to Users
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {isEditing ? 'Edit User' : 'Add New User'}
        </h1>
        <div className="w-24"></div> {/* Spacer for flex alignment */}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <FontAwesomeIcon icon={faUserEdit} className="mr-2 text-primary dark:text-light" />
                  User Information
                </h2>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      First Name *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faUser} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        className={`pl-10 block w-full rounded-md ${errors.firstName ? 'border-red-300' : 'border-gray-300'} shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                        placeholder="John"
                      />
                    </div>
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.firstName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Last Name *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faUser} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        className={`pl-10 block w-full rounded-md ${errors.lastName ? 'border-red-300' : 'border-gray-300'} shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                        placeholder="Doe"
                      />
                    </div>
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.lastName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faEnvelope} className="text-gray-400" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`pl-10 block w-full rounded-md ${errors.email ? 'border-red-300' : 'border-gray-300'} shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                        placeholder="john@example.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Password Section */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <FontAwesomeIcon icon={faLock} className="mr-2 text-primary dark:text-light" />
                  {isEditing ? 'Change Password' : 'Password'}
                </h2>
                
                <div className="space-y-4">
                  {isEditing && (
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
                      <p className="text-sm text-yellow-700 dark:text-yellow-400">
                        Leave password fields blank to keep the current password.
                      </p>
                    </div>
                  )}
                  
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {isEditing ? 'New Password' : 'Password *'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faLock} className="text-gray-400" />
                      </div>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={`pl-10 block w-full rounded-md ${errors.password ? 'border-red-300' : 'border-gray-300'} shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                        placeholder={isEditing ? 'Leave blank to keep current password' : '••••••••'}
                        autoComplete="new-password"
                      />
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.password}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {isEditing ? 'Leave blank to keep current password' : 'Password must be at least 6 characters'}
                    </p>
                  </div>
                  
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {isEditing ? 'Confirm New Password' : 'Confirm Password *'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faLock} className="text-gray-400" />
                      </div>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`pl-10 block w-full rounded-md ${errors.confirmPassword ? 'border-red-300' : 'border-gray-300'} shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                        placeholder="••••••••"
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Column - Permissions */}
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <FontAwesomeIcon icon={faUserShield} className="mr-2 text-primary dark:text-light" />
                  User Roles & Permissions
                </h2>
                
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md">
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="role-user"
                          name="role"
                          type="checkbox"
                          value="ROLE_USER"
                          checked={formData.roles.includes('ROLE_USER')}
                          onChange={handleChange}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="role-user" className="font-medium text-gray-700 dark:text-gray-300">
                          Standard User
                        </label>
                        <p className="text-gray-500 dark:text-gray-400">Can browse products and place orders</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="role-admin"
                          name="role"
                          type="checkbox"
                          value="ROLE_ADMIN"
                          checked={formData.roles.includes('ROLE_ADMIN')}
                          onChange={handleChange}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="role-admin" className="font-medium text-gray-700 dark:text-gray-300">
                          Administrator
                        </label>
                        <p className="text-gray-500 dark:text-gray-400">Full access to all administrative features</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Account Status
                </h2>
                
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="enabled"
                        name="enabled"
                        type="checkbox"
                        checked={formData.enabled}
                        onChange={handleChange}
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="enabled" className="font-medium text-gray-700 dark:text-gray-300">
                        Account is {formData.enabled ? 'Active' : 'Inactive'}
                      </label>
                      <p className="text-gray-500 dark:text-gray-400">
                        {formData.enabled 
                          ? 'User can log in and access their account.' 
                          : 'User cannot log in or access their account.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => navigate('/admin/users')}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={navigation.state === 'submitting'}
                    className={`inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${
                      navigation.state === 'submitting' ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  >
                    {navigation.state === 'submitting' ? (
                      <>
                        <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faSave} className="mr-2" />
                        {isEditing ? 'Update User' : 'Create User'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
