import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSessionStore } from '../../store/sessionStore';
import { useUiStore } from '../../store/uiStore';
import { Globe, LogOut, User as UserIcon } from 'lucide-react';

export const TopBar = () => {
  const { user, preferredLanguage, setLanguage, logout } = useSessionStore();
  const { addToast } = useUiStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    addToast(`Language updated successfully`, 'success');
  };

  const handleLogout = () => {
    logout();
    addToast('Logged out successfully', 'info');
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-green-deep text-paper border-b-4 border-yellow shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex flex-col select-none">
              <span className="font-display text-3xl font-bold tracking-wider leading-none text-paper">
                ADHIKAR<span className="text-yellow">SETU</span>
              </span>
              <span className="text-[10px] text-paper-dim/80 font-sans tracking-wide leading-none mt-1">
                अधिकार तक आवाज़ का पुल · Voice bridge to entitlements
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 text-[15px] font-medium font-sans">
            <Link
              to="/eligibility"
              className={`hover:text-yellow transition-colors ${
                isActive('/eligibility') ? 'text-yellow underline underline-offset-4 decoration-2' : 'text-paper'
              }`}
            >
              Find Schemes
            </Link>
            <Link
              to="/rejection"
              className={`hover:text-yellow transition-colors ${
                isActive('/rejection') ? 'text-yellow underline underline-offset-4 decoration-2' : 'text-paper'
              }`}
            >
              Explain Rejection
            </Link>
            {user && (
              <Link
                to="/history"
                className={`hover:text-yellow transition-colors ${
                  isActive('/history') ? 'text-yellow underline underline-offset-4 decoration-2' : 'text-paper'
                }`}
              >
                My History
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`hover:text-yellow transition-colors ${
                  isActive('/admin') ? 'text-yellow underline underline-offset-4 decoration-2' : 'text-paper'
                }`}
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* Right Side Settings */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="flex items-center bg-green border border-paper-dim/20 rounded-full px-3 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 mr-1.5 text-paper-dim" />
              <select
                value={preferredLanguage}
                onChange={handleLanguageChange}
                className="bg-transparent text-paper border-none outline-none font-sans cursor-pointer focus:ring-0 text-[13px]"
                aria-label="Language selection"
              >
                <option value="hi-IN" className="text-ink">हिंदी (Hindi)</option>
                <option value="en-IN" className="text-ink">English</option>
                <option value="te-IN" className="text-ink">తెలుగు (Telugu)</option>
                <option value="ta-IN" className="text-ink">தமிழ் (Tamil)</option>
                <option value="mr-IN" className="text-ink">मराठी (Marathi)</option>
                <option value="bn-IN" className="text-ink">বাংলা (Bengali)</option>
                <option value="gu-IN" className="text-ink">ગુજરાતી (Gujarati)</option>
                <option value="kn-IN" className="text-ink">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>

            {/* Auth Controls */}
            {user ? (
              <div className="flex items-center space-x-2">
                <span className="hidden sm:inline font-sans text-xs text-paper-dim/90 bg-green px-2 py-1 rounded">
                  {user.isGuest ? 'Guest Session' : user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-full hover:bg-green text-paper-dim hover:text-paper transition-colors"
                  title="Logout"
                  aria-label="Logout button"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-yellow bg-transparent text-yellow font-sans font-semibold text-xs tracking-wider uppercase hover:bg-yellow hover:text-green-deep transition-all duration-150"
              >
                <UserIcon className="w-3.5 h-3.5" />
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
export default TopBar;
