import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, History, Settings, Activity, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';

const Sidebar = () => {
    const [collapsed, setCollapsed] = useState(false);

    const toggleSidebar = () => setCollapsed(!collapsed);

    return (
        <nav className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="brand">
                <div className="brand-icon">
                    <Activity size={24} />
                </div>
                <div className="brand-text">
                    <h1>ALS Monitor</h1>
                    <p></p>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', flex: 1 }}>
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Dashboard">
                    <LayoutDashboard size={20} />
                    <span className="nav-text">Overview</span>
                </NavLink>

                <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="History">
                    <History size={20} />
                    <span className="nav-text">Data History</span>
                </NavLink>

                <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Settings">
                    <Settings size={20} />
                    <span className="nav-text">Configuration</span>
                </NavLink>
            </div>

            <button onClick={toggleSidebar} className="btn-ghost" style={{ justifyContent: 'center', marginBottom: '1rem', width: '100%', padding: '0.5rem' }}>
                {collapsed ? <ChevronRight size={16} /> : <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ChevronLeft size={16} /> Collapse</div>}
            </button>

            <div className="sidebar-footer" style={{ padding: '1rem', borderTop: '1px solid var(--sidebar-border)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>System Status</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--status-positive)' }}>
                    <span style={{ width: 8, height: 8, background: 'var(--status-positive)', borderRadius: '50%' }}></span>
                    Online
                </div>
            </div>
        </nav>
    );
};

export default Sidebar;
