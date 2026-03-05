import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import HistoryPage from './components/History';
import SettingsPage from './components/Settings';
import Login from './components/Login';
import DoctorPatientList from './components/DoctorPatientList';
import './index.css';

// Default User Settings (Fallback)
const DEFAULT_USER = {
    name: "John Doe",
    id: "ALS-9281",
    age: "54",
    role: "patient"
};



function App() {
    // Check if user is already logged in from localStorage
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('als_user_session');
        return saved ? JSON.parse(saved) : null;
    });

    const [patientDetails, setPatientDetails] = useState(() => {
        const saved = localStorage.getItem('als_patient_details');
        return saved ? JSON.parse(saved) : DEFAULT_USER;
    });

    // New state for Doctor's selected view
    const [selectedPatient, setSelectedPatient] = useState(null);

    useEffect(() => {
        if (user) {
            localStorage.setItem('als_user_session', JSON.stringify(user));
        } else {
            localStorage.removeItem('als_user_session');
        }
    }, [user]);

    useEffect(() => {
        localStorage.setItem('als_patient_details', JSON.stringify(patientDetails));
    }, [patientDetails]);

    const handleLogin = (userData) => {
        setUser(userData);
        // If logged in as patient, update the patient details context too so the dashboard reflects it
        if (userData.role === 'patient') {
            setPatientDetails(userData);
        }
    };

    const handleLogout = () => {
        setUser(null);
        setSelectedPatient(null);
        localStorage.removeItem('als_user_session');
    };

    const handleBackToList = () => {
        setSelectedPatient(null);
    };

    // Unified render structure
    return (
        <ThemeProvider>
            <NotificationProvider>
                <Router>
                    {!user ? (
                        <Login onLogin={handleLogin} />
                    ) : (
                        <div className="app-layout">
                            {/* Navbar is always rendered when user is logged in */}
                            <Navbar
                                onLogout={handleLogout}
                                user={user}
                                onBack={user.role === 'doctor' && selectedPatient ? handleBackToList : undefined}
                            />

                            {/* Main Content Area */}
                            {(user.role === 'doctor' && !selectedPatient) ? (
                                <DoctorPatientList onSelectPatient={setSelectedPatient} />
                            ) : (
                                <main className="main-viewport">
                                    <Routes>
                                        <Route
                                            path="/"
                                            element={<Dashboard
                                                patientDetails={user.role === 'doctor' ? selectedPatient : patientDetails}
                                                setPatientDetails={setPatientDetails}
                                            />}
                                        />
                                        <Route path="/history" element={<HistoryPage />} />
                                        <Route
                                            path="/settings"
                                            element={<SettingsPage
                                                patientDetails={user.role === 'doctor' ? selectedPatient : patientDetails}
                                                onSave={user.role === 'patient' ? setPatientDetails : () => { }}
                                            />}
                                        />
                                        <Route path="*" element={<Navigate to="/" replace />} />
                                    </Routes>
                                </main>
                            )}
                        </div>
                    )}
                </Router>
            </NotificationProvider>
        </ThemeProvider>
    );
}

export default App;
