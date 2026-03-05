import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, Settings, Activity, LogOut, ArrowLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ onLogout, onBack, user }) => {
    const location = useLocation();
    const { theme } = useTheme();

    const isActive = (path) => location.pathname === path;

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/history', label: 'History', icon: History },
        { path: '/settings', label: 'Settings', icon: Settings }
    ];

    const mobileNav = (
        <nav className="mobile-bottom-nav">
            {onBack && (
                <button
                    className="nav-item-mobile"
                    onClick={onBack}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                    <div className="mobile-icon-wrapper">
                        <ArrowLeft size={24} color="var(--accent-purple)" />
                    </div>
                    <span className="mobile-label" style={{ color: 'var(--accent-purple)' }}>Back</span>
                </button>
            )}

            {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item-mobile ${active ? 'active' : ''}`}
                    >
                        <div className="mobile-icon-wrapper">
                            <Icon size={24} strokeWidth={active ? 2.5 : 2} />
                        </div>
                        <span className="mobile-label">{item.label}</span>
                    </Link>
                );
            })}
            <button
                className="nav-item-mobile"
                onClick={onLogout}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
                <div className="mobile-icon-wrapper">
                    <LogOut size={24} color="var(--status-negative)" />
                </div>
                <span className="mobile-label" style={{ color: 'var(--status-negative)' }}>Logout</span>
            </button>
        </nav>
    );

    return (
        <>
            {/* --- MOBILE TOP HEADER --- */}
            <div className="mobile-top-header">
                <div className="brand-pill">
                    <div className="brand-icon-mini">
                        <Activity size={20} color="white" />
                    </div>
                    <span className="brand-name">ALS Monitor</span>
                </div>
            </div>

            {/* --- DESKTOP TOP NAVIGATION --- */}
            <nav className="desktop-nav glass-panel">
                <div className="nav-container">
                    {/* Brand */}
                    <div className="brand-pill">
                        {onBack ? (
                            <button
                                onClick={onBack}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    marginRight: '0.5rem',
                                    color: 'white'
                                }}
                            >
                                <ArrowLeft size={18} />
                            </button>
                        ) : (
                            <div className="brand-icon-mini">
                                <Activity size={20} color="white" />
                            </div>
                        )}
                        <span className="brand-name">ALS Monitor</span>
                    </div>

                    {/* Links */}
                    <div className="nav-links">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`nav-item-desktop ${active ? 'active' : ''}`}
                                >
                                    <Icon size={18} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                        <button
                            className="nav-item-desktop"
                            onClick={onLogout}
                            style={{
                                background: 'rgba(252, 165, 165, 0.1)',
                                border: '1px solid rgba(252, 165, 165, 0.2)',
                                color: 'var(--status-negative)',
                                cursor: 'pointer',
                                marginLeft: '0.5rem'
                            }}
                        >
                            <LogOut size={16} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* --- MOBILE BOTTOM NAVIGATION (PORTAL) --- */}
            {createPortal(mobileNav, document.body)}
        </>
    );
};

export default Navbar;
