import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between">
          <div className="flex space-x-7">
            <div>
              <Link to="/" className="flex items-center py-4">
                <span className="font-semibold text-gray-800 text-lg">
                  Interview Prep AI
                </span>
              </Link>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-3">
            {currentUser ? (
              <>
                <Link to="/dashboard" className="py-2 px-4 font-medium text-gray-700 rounded hover:bg-gray-100 transition duration-300">
                  Dashboard
                </Link>
                <span className="py-2 px-4 font-medium text-gray-700">
                  Welcome, {currentUser.username}
                </span>
                <button 
                  onClick={handleLogout}
                  className="py-2 px-4 font-medium text-white bg-blue-500 rounded hover:bg-blue-600 transition duration-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="py-2 px-4 font-medium text-gray-700 rounded hover:bg-gray-100 transition duration-300">
                  Login
                </Link>
                <Link to="/register" className="py-2 px-4 font-medium text-white bg-blue-500 rounded hover:bg-blue-600 transition duration-300">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;