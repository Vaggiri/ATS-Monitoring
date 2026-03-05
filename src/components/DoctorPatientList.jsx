import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { User, Activity, Clock, ChevronRight } from 'lucide-react';

const DoctorPatientList = ({ onSelectPatient }) => {
    // 1. Fetch only the available patient from localStorage
    const saved = localStorage.getItem('als_patient_details');
    // If no patient is saved, we don't show any list (or show empty state)
    // The requirement is "show the available patients" (which implies the one from patient page)
    const patient = saved ? JSON.parse(saved) : null;

    const containerRef = useRef(null);

    useGSAP(() => {
        gsap.from(".patient-card", {
            y: 40,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out"
        });

        gsap.from(".heading-animate", {
            y: -20,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out"
        });
    }, { scope: containerRef });

    return (
        <div className="doctor-view-container" ref={containerRef}>
            <style>
                {`
                .doctor-view-container {
                     min-height: 100vh;
                     background: #000000;
                     padding: 3rem;
                }
                .view-header {
                    margin-bottom: 3rem;
                    text-align: center;
                }
                .view-title {
                    font-size: 2.5rem;
                    margin-bottom: 0.5rem;
                    background: linear-gradient(to right, #fff, #a5b4fc);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .view-subtitle {
                    color: var(--text-secondary);
                }
                .patients-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
                    gap: 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .patient-card {
                    background: #0a0a0f;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    border-radius: 24px;
                    padding: 2rem;
                    cursor: pointer;
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    position: relative;
                    overflow: hidden;
                    transform-style: preserve-3d;
                }
                .patient-card:hover {
                    transform: translateY(-6px) rotateX(1deg);
                    background: #0f0f18;
                    border-color: var(--accent-purple);
                    box-shadow: 0 24px 48px -12px rgba(124, 58, 237, 0.2),
                                0 0 0 1px rgba(124, 58, 237, 0.15);
                }
                [data-theme='light-professional'] .doctor-view-container {
                    background: #ffffff;
                }
                [data-theme='light-professional'] .patient-card {
                    background: #ffffff;
                    border: 1px solid rgba(0,0,0,0.06);
                    box-shadow: 0 4px 20px rgba(0,0,0,0.06);
                }
                [data-theme='light-professional'] .patient-card:hover {
                    box-shadow: 0 20px 40px -10px rgba(124, 58, 237, 0.15);
                    background: #fafafa;
                }
                .card-header {
                    display: flex;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }
                .card-avatar {
                    width: 50px;
                    height: 50px;
                    background: linear-gradient(135deg, #a855f7, #6366f1);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: 700;
                    margin-right: 1rem;
                    font-size: 1.2rem;
                }
                .card-info h3 {
                    margin: 0;
                    font-size: 1.1rem;
                    color: var(--text-primary);
                }
                .card-id {
                    font-size: 0.8rem;
                    color: var(--text-secondary);
                    font-family: var(--font-mono);
                    margin-top: 4px;
                    display: block;
                }
                .status-badge {
                    margin-left: auto;
                    background: rgba(167, 243, 208, 0.1);
                    color: var(--status-positive);
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 500;
                }
                .card-stats {
                    display: flex;
                    justify-content: space-between;
                    margin-top: 1.5rem;
                    padding-top: 1.5rem;
                    border-top: 1px solid var(--card-border);
                }
                .stat-item {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .stat-label {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                .stat-value {
                    color: var(--text-primary);
                    font-weight: 600;
                }
                .action-btn {
                    margin-top: 1.5rem;
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    background: rgba(114, 9, 183, 0.1);
                    color: #a855f7;
                    border: none;
                    padding: 12px;
                    border-radius: 12px;
                    font-weight: 600;
                    transition: background 0.2s;
                }
                .patient-card:hover .action-btn {
                    background: var(--accent-purple);
                    color: white;
                }

                @media (max-width: 600px) {
                    .doctor-view-container {
                         padding: 1.5rem;
                    }
                    .view-title {
                        font-size: 1.8rem;
                    }
                    .patients-grid {
                        grid-template-columns: 1fr;
                    }
                }
                `}
            </style>

            <div className="view-header heading-animate">
                <h1 className="view-title">Patient Portal</h1>
                <p className="view-subtitle">Select a patient to view their clinical dashboard</p>
            </div>

            <div className="patients-grid">
                {patient ? (
                    <div className="patient-card" onClick={() => onSelectPatient(patient)}>
                        <div className="card-header">
                            <div className="card-avatar">
                                {patient.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div className="card-info">
                                <h3>{patient.name}</h3>
                                <span className="card-id">{patient.id}</span>
                            </div>
                            <span className="status-badge">Active</span>
                        </div>

                        <div className="card-stats">
                            <div className="stat-item">
                                <span className="stat-label"><Clock size={14} /> Age</span>
                                <span className="stat-value">{patient.age} yrs</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label"><Activity size={14} /> Status</span>
                                <span className="stat-value">Stable</span>
                            </div>
                        </div>

                        <button className="action-btn">
                            View Dashboard <ChevronRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="patient-card" style={{ textAlign: 'center', opacity: 0.7 }}>
                        <h3>No patients found</h3>
                        <p style={{ color: 'var(--text-muted)' }}>No patient data has been saved locally yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorPatientList;
