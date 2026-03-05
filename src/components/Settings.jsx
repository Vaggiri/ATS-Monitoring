import { useState, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext';
import { Moon, Sun, Bell, Volume2, Shield, User } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const SettingsPage = ({ patientDetails, onSave }) => {
    const { theme, setTheme } = useTheme();
    const notify = useNotification();

    // Local state for profile editing
    const [profile, setProfile] = useState(patientDetails || {});

    const handleProfileSave = () => {
        if (onSave) {
            onSave(profile);
            notify.success("Profile updated successfully.");
        }
    };

    const settingsRef = useRef(null);

    useGSAP(() => {
        gsap.from('.settings-panel', {
            y: 30,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out'
        });
    }, { scope: settingsRef });

    return (
        <div className="settings-container" ref={settingsRef}>
            <style>
                {`
                .settings-container {
                    width: 100%;
                }
                .settings-header {
                    margin-bottom: 2rem;
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: var(--text-primary);
                }
                .settings-panel {
                    padding: 2rem;
                    margin-bottom: 2rem;
                    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                                box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .settings-panel:hover {
                    transform: translateY(-3px);
                }
                .panel-header {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                }
                .panel-icon {
                    padding: 10px;
                    border-radius: 12px;
                }
                .panel-title {
                    margin: 0;
                    font-size: 1.1rem;
                    color: var(--text-primary);
                }
                .theme-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 0.75rem;
                }
                .theme-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    padding: 0.75rem;
                }
                .alerts-grid {
                    display: flex;
                    gap: 1rem;
                    flex-wrap: wrap;
                }
                .thresholds-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .profile-edit-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }

                @media (max-width: 600px) {
                    .settings-panel {
                        padding: 1rem;
                        margin-bottom: 1rem;
                    }
                    .theme-grid {
                        grid-template-columns: 1fr;
                    }
                    .alerts-grid {
                        flex-direction: column;
                    }
                    .alerts-grid button {
                        width: 100%;
                    }
                    .profile-edit-grid {
                        grid-template-columns: 1fr;
                    }
                }
                `}
            </style>

            <h2 className="settings-header">Configuration</h2>

            {/* Profile Settings (Only if props are provided) */}
            {patientDetails && (
                <div className="glass-panel settings-panel">
                    <div className="panel-header">
                        <div className="panel-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
                            <User size={24} color="#6366f1" />
                        </div>
                        <div>
                            <h3 className="panel-title">Profile Settings</h3>
                            <p className="text-muted" style={{ margin: 0 }}>Manage your personal details</p>
                        </div>
                    </div>

                    <div className="profile-edit-grid">
                        <div>
                            <label className="metric-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Full Name</label>
                            <input
                                className="filter-input"
                                style={{ width: '100%' }}
                                value={profile.name || ''}
                                onChange={e => setProfile({ ...profile, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="metric-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Patient ID</label>
                            <input
                                className="filter-input"
                                style={{ width: '100%' }}
                                value={profile.id || ''}
                                onChange={e => setProfile({ ...profile, id: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="metric-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Age</label>
                            <input
                                className="filter-input"
                                style={{ width: '100%' }}
                                value={profile.age || ''}
                                onChange={e => setProfile({ ...profile, age: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                        <button className="btn-primary" onClick={handleProfileSave}>Update Profile</button>
                    </div>
                </div>
            )}

            {/* Theme Section */}
            <div className="glass-panel settings-panel">
                <div className="panel-header">
                    <div className="panel-icon" style={{ background: 'rgba(56, 189, 248, 0.1)' }}>
                        <Sun size={20} color="var(--accent-cyan)" />
                    </div>
                    <div>
                        <h3 className="panel-title">Appearance</h3>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>Customize the interface theme</p>
                    </div>
                </div>

                <div className="theme-grid">
                    <button
                        className={`btn-ghost theme-btn ${theme === 'dark-aurora' ? 'active-theme-btn' : ''}`}
                        onClick={() => setTheme('dark-aurora')}
                        style={{
                            border: theme === 'dark-aurora' ? '2px solid var(--accent-cyan)' : '1px solid var(--card-border)'
                        }}
                    >
                        <Moon size={18} />
                        <span>Aurora Dark</span>
                    </button>

                    <button
                        className={`btn-ghost theme-btn ${theme === 'light-professional' ? 'active-theme-btn' : ''}`}
                        onClick={() => setTheme('light-professional')}
                        style={{
                            border: theme === 'light-professional' ? '2px solid var(--accent-cyan)' : '1px solid var(--card-border)'
                        }}
                    >
                        <Sun size={18} />
                        <span>Professional Light</span>
                    </button>
                </div>
            </div>

            {/* Notifications & Tests */}
            <div className="glass-panel settings-panel">
                <div className="panel-header">
                    <div className="panel-icon" style={{ background: 'rgba(192, 132, 252, 0.1)' }}>
                        <Bell size={24} color="var(--accent-purple)" />
                    </div>
                    <div>
                        <h3 className="panel-title">System Alerts</h3>
                        <p className="text-muted" style={{ margin: 0 }}>Test notification channels</p>
                    </div>
                </div>

                <div className="alerts-grid">
                    <button className="btn-ghost" onClick={() => notify.info("System calibration started...")}>
                        Test Info Toast
                    </button>
                    <button className="btn-ghost" onClick={() => notify.success("Data synchronization complete.")}>
                        Test Success Toast
                    </button>
                    <button className="btn-ghost" onClick={() => notify.warning("Connection latency detected.")}>
                        Test Warning Toast
                    </button>
                    <button className="btn-ghost" onClick={() => notify.error("Sensor disconnected!")}>
                        Test Critical Alert
                    </button>
                </div>
            </div>

            {/* Thresholds */}
            <div className="glass-panel settings-panel">
                <div className="panel-header">
                    <div className="panel-icon" style={{ background: 'rgba(52, 211, 153, 0.1)' }}>
                        <Shield size={24} color="var(--accent-emerald)" />
                    </div>
                    <div>
                        <h3 className="panel-title">Clinical Thresholds</h3>
                        <p className="text-muted" style={{ margin: 0 }}>Set alert triggers for bio-data</p>
                    </div>
                </div>

                <div className="thresholds-grid">
                    <div>
                        <label className="metric-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Grip Strength Alert (Below %)</label>
                        <input className="filter-input" type="number" defaultValue={20} style={{ width: '100%' }} />
                    </div>
                    <div>
                        <label className="metric-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Voice Intensity Alert (Below dB)</label>
                        <input className="filter-input" type="number" defaultValue={40} style={{ width: '100%' }} />
                    </div>
                </div>

                <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                    <button className="btn-primary" onClick={() => {
                        notify.success("Threshold configuration saved.");
                    }}>Save Changes</button>
                </div>
            </div>

        </div>
    );
};

export default SettingsPage;
