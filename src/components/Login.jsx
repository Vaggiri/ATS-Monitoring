import { useState, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useTheme } from '../context/ThemeContext';

const Login = ({ onLogin }) => {
    // We can use the theme context here if we want to programmatically change things,
    // but CSS variables handling is preferred. We just need to make sure the CSS 
    // variables defined in index.css are being used correctly.
    // However, since Login is outside the ThemeProvider in App.jsx (initial render),
    // we might not have access to theme context if it's rendered *before* ThemeProvider.
    // Wait, in App.jsx: 
    // if (!user) return <ThemeProvider><Login ... /></ThemeProvider>
    // So we DO have access. 
    // To handle "Dark/Light" switch specific styles that aren't covered by global vars,
    // we can use a toggle here or just rely on the global data-theme attribute.

    const [userType, setUserType] = useState('patient'); // 'patient' | 'doctor'
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // We can toggle theme manually here for the login page specifically if needed,
    // but the user likely toggles it via some global mechanism (which isn't in Login page yet).
    // Let's assume the user toggled it elsewhere or we add a toggle here.

    const containerRef = useRef(null);
    const cardRef = useRef(null);

    useGSAP(() => {
        const tl = gsap.timeline();

        // Clear any previous props to ensure clean state on re-renders
        gsap.set(cardRef.current, { clearProps: "all" });
        gsap.set(".stagger-item", { clearProps: "all" });

        tl.from(cardRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out"
        })
            .from(".stagger-item", {
                y: 20,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power2.out"
            }, "-=0.6");

    }, { scope: containerRef });

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        setTimeout(() => {
            if (userType === 'patient') {
                if (id === 'PAT-001' && password === 'patient') {
                    onLogin({
                        name: "John Doe",
                        id: "ALS-9281",
                        age: "54",
                        role: 'patient'
                    });
                } else {
                    setError('Invalid Patient Credentials');
                    setLoading(false);
                }
            } else {
                if (id === 'DOC-001' && password === 'doctor') {
                    onLogin({
                        name: "Dr. Sarah Smith",
                        id: "DOC-001",
                        specialty: "Neurologist",
                        role: 'doctor'
                    });
                } else {
                    setError('Invalid Doctor Credentials');
                    setLoading(false);
                }
            }
        }, 800);
    };

    return (
        <div className="login-container" ref={containerRef}>
            <style>
                {`
                .login-container {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    background: #000000;
                    padding: 1rem;
                    position: relative;
                    overflow: hidden;
                }
                .login-container::before {
                    content: '';
                    position: absolute;
                    width: 400px;
                    height: 400px;
                    background: radial-gradient(circle, rgba(76, 201, 240, 0.08) 0%, transparent 70%);
                    top: 10%;
                    left: -10%;
                    border-radius: 50%;
                    animation: floatOrb 8s ease-in-out infinite;
                    pointer-events: none;
                }
                .login-container::after {
                    content: '';
                    position: absolute;
                    width: 350px;
                    height: 350px;
                    background: radial-gradient(circle, rgba(124, 58, 237, 0.08) 0%, transparent 70%);
                    bottom: 10%;
                    right: -5%;
                    border-radius: 50%;
                    animation: floatOrb 10s ease-in-out infinite reverse;
                    pointer-events: none;
                }
                @keyframes floatOrb {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(30px, -20px) scale(1.05); }
                }
                .login-card {
                    background: rgba(10, 10, 15, 0.85);
                    backdrop-filter: blur(32px) saturate(150%);
                    -webkit-backdrop-filter: blur(32px) saturate(150%);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 28px;
                    padding: 3rem 2.5rem;
                    width: 100%;
                    max-width: 440px;
                    box-shadow: 0 40px 80px -16px rgba(0, 0, 0, 0.8),
                                0 0 0 1px rgba(255,255,255,0.03);
                    position: relative;
                    overflow: visible;
                    z-index: 10;
                }
                
                /* LIGHT MODE OVERRIDES specifically for Login Card if not handled by vars */
                [data-theme='light-professional'] .login-container {
                     background: #ffffff;
                }
                [data-theme='light-professional'] .login-container::before {
                    background: radial-gradient(circle, rgba(14, 165, 233, 0.06) 0%, transparent 70%);
                }
                [data-theme='light-professional'] .login-container::after {
                    background: radial-gradient(circle, rgba(124, 58, 237, 0.05) 0%, transparent 70%);
                }
                [data-theme='light-professional'] .login-card {
                    background: rgba(255, 255, 255, 0.95);
                    border: 1px solid rgba(0,0,0,0.06);
                    box-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.1),
                                0 0 0 1px rgba(0,0,0,0.03);
                }

                /* Glow effect */
                .login-card::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: radial-gradient(circle, rgba(76, 201, 240, 0.08) 0%, transparent 60%);
                    pointer-events: none;
                    z-index: -1;
                }
                
                .toggle-container {
                    display: flex;
                    background: rgba(0, 0, 0, 0.2);
                    border-radius: 50px;
                    padding: 5px;
                    margin-bottom: 2.5rem;
                    position: relative;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                }
                
                [data-theme='light-professional'] .toggle-container {
                    background: rgba(0, 0, 0, 0.05);
                    border: 1px solid rgba(0,0,0,0.05);
                }

                .toggle-btn {
                    flex: 1;
                    padding: 12px;
                    border: none;
                    background: transparent;
                    color: var(--text-secondary);
                    font-family: var(--font-heading);
                    font-weight: 600;
                    cursor: pointer;
                    border-radius: 40px;
                    transition: all 0.3s ease;
                    z-index: 2;
                    font-size: 0.95rem;
                }
                .toggle-btn.active {
                    color: white;
                }
                
                .toggle-indicator {
                    position: absolute;
                    top: 5px;
                    bottom: 5px;
                    left: 5px;
                    width: calc(50% - 5px);
                    background: var(--accent-cyan);
                    border-radius: 40px;
                    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    z-index: 1;
                    box-shadow: 0 4px 15px rgba(76, 201, 240, 0.4);
                }
                .toggle-indicator.right {
                    transform: translateX(100%);
                    background: var(--accent-purple);
                    box-shadow: 0 4px 15px rgba(114, 9, 183, 0.4);
                }
                
                .input-group {
                    margin-bottom: 1.5rem;
                }
                .input-label {
                    display: block;
                    color: var(--text-muted);
                    font-size: 0.85rem;
                    margin-bottom: 0.75rem;
                    font-weight: 500;
                    margin-left: 4px;
                }
                
                .login-input {
                    width: 100%;
                    background: rgba(0, 0, 0, 0.25);
                    border: 1px solid var(--input-border);
                    padding: 16px 18px; /* Slightly larger padding */
                    border-radius: 16px;
                    color: var(--text-primary);
                    font-family: var(--font-heading);
                    font-size: 1rem;
                    outline: none;
                    transition: all 0.2s;
                    box-sizing: border-box;
                }
                
                [data-theme='light-professional'] .login-input {
                    background: white;
                    color: #1f2937;
                    border-color: #e5e7eb;
                }
                
                .login-input:focus {
                    border-color: var(--accent-cyan);
                    background: rgba(0, 0, 0, 0.5);
                    box-shadow: 0 0 0 4px rgba(76, 201, 240, 0.1),
                                0 0 20px rgba(76, 201, 240, 0.05);
                }

                [data-theme='light-professional'] .login-input:focus {
                    background: white;
                    border-color: var(--accent-cyan);
                }

                /* Ensure button is visible! */
                .login-btn-container {
                    margin-top: 2rem;
                    width: 100%;
                }
                
                .login-btn {
                    width: 100%;
                    padding: 16px;
                    border-radius: 50px;
                    border: none;
                    background: linear-gradient(135deg, var(--accent-cyan), #4361ee);
                    color: white;
                    font-weight: 700;
                    font-family: var(--font-heading);
                    font-size: 1.1rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 25px -5px rgba(67, 97, 238, 0.4);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    /* Ensure no weird height collapse */
                    min-height: 56px; 
                }
                .login-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 20px 35px -5px rgba(67, 97, 238, 0.5);
                }
                .login-btn:active {
                    transform: translateY(0);
                }
                .login-btn.doctor-mode {
                    background: linear-gradient(135deg, var(--accent-purple), #560bad);
                    box-shadow: 0 10px 25px -5px rgba(114, 9, 183, 0.4);
                }
                .login-btn.doctor-mode:hover {
                    box-shadow: 0 20px 35px -5px rgba(114, 9, 183, 0.5);
                }
                
                .login-title {
                    text-align: center;
                    margin-bottom: 0.5rem;
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: var(--text-primary);
                    letter-spacing: -0.02em;
                }
                
                .login-subtitle {
                    text-align: center;
                    color: var(--text-secondary);
                    margin-bottom: 2.5rem;
                    font-size: 1rem;
                }
                
                .error-msg {
                    color: #ef4444;
                    font-size: 0.9rem;
                    text-align: center;
                    margin-bottom: 1.5rem;
                    background: rgba(239, 68, 68, 0.1);
                    padding: 12px;
                    border-radius: 12px;
                    border: 1px solid rgba(239, 68, 68, 0.2);
                }

                @media (max-width: 480px) {
                    .login-card {
                        padding: 2rem 1.5rem;
                        border-radius: 24px;
                    }
                    .login-title {
                        font-size: 2rem;
                    }
                    .login-subtitle {
                        margin-bottom: 2rem;
                    }
                    .login-btn {
                        padding: 14px;
                        font-size: 1rem;
                    }
                }
                `}
            </style>

            <div className="login-card" ref={cardRef}>
                <h1 className="login-title stagger-item">Welcome</h1>
                <p className="login-subtitle stagger-item">Select your role to continue</p>

                <div className="toggle-container stagger-item">
                    <div className={`toggle-indicator ${userType === 'doctor' ? 'right' : ''}`}></div>
                    <button
                        className={`toggle-btn ${userType === 'patient' ? 'active' : ''}`}
                        onClick={() => setUserType('patient')}
                    >
                        Patient
                    </button>
                    <button
                        className={`toggle-btn ${userType === 'doctor' ? 'active' : ''}`}
                        onClick={() => setUserType('doctor')}
                    >
                        Doctor
                    </button>
                </div>

                <form onSubmit={handleLogin}>
                    {error && <div className="error-msg stagger-item">{error}</div>}

                    <div className="input-group stagger-item">
                        <label className="input-label">ID Number</label>
                        <input
                            type="text"
                            className="login-input"
                            placeholder={userType === 'patient' ? "e.g. PAT-001" : "e.g. DOC-001"}
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                        />
                    </div>

                    <div className="input-group stagger-item">
                        <label className="input-label">Password</label>
                        <input
                            type="password"
                            className="login-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="login-btn-container stagger-item">
                        <button
                            type="submit"
                            className={`login-btn ${userType === 'doctor' ? 'doctor-mode' : ''}`}
                            disabled={loading}
                        >
                            {loading ? 'Authenticating...' : `Login as ${userType === 'patient' ? 'Patient' : 'Doctor'}`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
