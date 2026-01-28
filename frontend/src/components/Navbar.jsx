import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMic, FiLogOut, FiUser } from 'react-icons/fi';

const Navbar = () => {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-fuchsia-800 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <FiMic className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                Speech<span className="text-fuchsia-800">ToText</span>
              </span>
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* User info */}
                <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 bg-gray-100 rounded-full">
                  <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                    <FiUser className="w-3.5 h-3.5 text-fuchsia-800" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
                  </span>
                </div>

                {/* Logout button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium"
                >
                  <FiLogOut className="w-5 h-5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-700 hover:text-fuchsia-600 font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 bg-fuchsia-800 text-white rounded-xl hover:bg-fuchsia-700 font-medium transition-all shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                >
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
