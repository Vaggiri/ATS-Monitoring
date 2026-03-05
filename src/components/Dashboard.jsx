import { useEffect, useState, useMemo, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { db } from '../firebase';
import { ref, onValue, limitToLast, query } from 'firebase/database';
import { calculateMean, calculateALSScore } from '../utils/AnalyticsUtils';
import { useTheme } from '../context/ThemeContext';
import { Share2, Activity, ArrowUpRight, ArrowDownRight, Wind, Zap, TrendingUp, Thermometer } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// --- Analytics Logic ---
const calculateChange = (current, previous) => {
    if (!previous) return 0;
    return ((current - previous) / previous) * 100;
};

const TrendDisplay = ({ change, label }) => {
    // Logic: Increase = Green (Positive), Decrease = Red (Negative)
    const isPositive = change >= 0;

    return (
        <div className={`trend-badge ${isPositive ? 'trend-positive' : 'trend-negative'}`}>
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(change).toFixed(1)}% {label}
        </div>
    );
};

// Metric Card Component
const MetricCard = ({ title, value, unit, change, icon: Icon }) => (
    <div className="glass-panel metric-card grid-col-1">
        <div className="metric-header">
            <div>
                {/* Metric Label Color is handled by CSS */}
                <div className="metric-label">{title}</div>
                <div className="metric-value-row">
                    <span className="metric-value">{value}</span>
                    <span className="metric-unit">{unit}</span>
                </div>
            </div>
            <div className="metric-icon-bg">
                <Icon size={24} className="metric-icon" />
            </div>
        </div>
        <div className="metric-meta">
            <TrendDisplay change={change} label="vs prev" />
        </div>
    </div>
);

const Dashboard = ({ patientDetails, setPatientDetails }) => {
    const [rawData, setRawData] = useState([]);
    const { theme } = useTheme();

    // --- HIGH CONTRAST TEXT COLORS ---
    const textColor = theme === 'light-professional' ? '#0f172a' : '#f8fafc';
    const subTextColor = theme === 'light-professional' ? '#334155' : '#cbd5e1';

    const gridColor = theme === 'light-professional' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';

    useEffect(() => {
        const gripRef = query(ref(db, 'als_data'), limitToLast(100));
        const unsubscribe = onValue(gripRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const entries = Object.entries(data).map(([key, val]) => ({ id: key, ...val }));
                entries.sort((a, b) => a.timestamp - b.timestamp);
                setRawData(entries);
            }
        });
        return () => unsubscribe();
    }, []);

    const { charts, analytics } = useMemo(() => {
        if (!rawData.length) return { charts: null, analytics: null };

        // Process Data
        const timestamps = rawData.map(d => new Date(d.timestamp * 1000));
        const labels = timestamps.map(t => t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

        const gripVolts = rawData.map(d => Number(d.grip_volts));
        const gripPct = gripVolts.map(v => Math.min((v / 3.3) * 100, 100));
        const micRaw = rawData.map(d => Number(d.mic_level));
        const tempData = rawData.map(d => Number(d.temperature_c || 0));

        // Calculate Progression Score (now includes temperature)
        const scores = gripPct.map((g, i) => calculateALSScore(g, micRaw[i], tempData[i]));

        // Current Stats
        const currentGrip = gripPct[gripPct.length - 1];
        const prevGrip = gripPct[gripPct.length - 2] || currentGrip;

        const currentMic = micRaw[micRaw.length - 1];
        const prevMic = micRaw[micRaw.length - 2] || currentMic;

        const currentTemp = tempData[tempData.length - 1];
        const prevTemp = tempData[tempData.length - 2] || currentTemp;

        const currentScore = scores[scores.length - 1];

        // Change Calculation
        const gripChange = calculateChange(currentGrip, prevGrip);
        const micChange = calculateChange(currentMic, prevMic);
        const tempChange = calculateChange(currentTemp, prevTemp);

        // Chart 1: Grip - Cyan/Blue Gradient
        const gripChart = {
            labels,
            datasets: [{
                label: 'Motor Function',
                data: gripPct,
                borderColor: '#38bdf8',
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(56, 189, 248, 0.5)");
                    gradient.addColorStop(1, "rgba(56, 189, 248, 0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#fff'
            }]
        };

        // Chart 2: Mic - Purple Gradient
        const micChart = {
            labels,
            datasets: [{
                label: 'Bulbar Function',
                data: micRaw,
                borderColor: '#c084fc',
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(192, 132, 252, 0.5)");
                    gradient.addColorStop(1, "rgba(192, 132, 252, 0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#fff'
            }]
        };

        // Chart 3: Temperature - Orange/Amber Gradient
        const tempChart = {
            labels,
            datasets: [{
                label: 'Body Temperature',
                data: tempData,
                borderColor: '#fb923c',
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(251, 146, 60, 0.5)");
                    gradient.addColorStop(1, "rgba(251, 146, 60, 0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#fff'
            }]
        };

        // Chart 4: ALS Progression Score - Emerald (Health) Gradient
        const scoreChart = {
            labels,
            datasets: [{
                label: 'ALS Progression Score',
                data: scores,
                borderColor: '#34d399',
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(52, 211, 153, 0.5)");
                    gradient.addColorStop(1, "rgba(52, 211, 153, 0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointBackgroundColor: '#fff'
            }]
        };

        return {
            charts: { grip: gripChart, mic: micChart, temp: tempChart, score: scoreChart },
            analytics: { currentGrip, prevGrip, gripChange, currentMic, micChange, currentTemp, tempChange, currentScore }
        };
    }, [rawData]);

    // Chart Configuration with X-Axis
    const getChartOptions = (showYAxis = true, max = null) => {
        const scales = {
            x: {
                display: true,
                grid: { display: false },
                ticks: {
                    maxTicksLimit: 8,
                    color: subTextColor, // High contrast
                    font: { size: 10, family: 'JetBrains Mono', weight: 500 }
                }
            },
            y: {
                display: showYAxis,
                min: 0,
                grid: { color: gridColor },
                ticks: {
                    color: subTextColor, // High contrast
                    font: { family: 'JetBrains Mono', weight: 500 }
                },
                border: { display: false }
            }
        };

        // Only apply max if provided
        if (max !== null) {
            scales.y.max = max;
        }

        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: theme === 'light-professional' ? 'rgba(255,255,255,0.95)' : 'rgba(30,30,40,0.95)',
                    titleColor: theme === 'light-professional' ? '#0f172a' : '#ffffff',
                    bodyColor: theme === 'light-professional' ? '#334155' : '#cbd5e1',
                    borderColor: theme === 'light-professional' ? '#e2e8f0' : 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                }
            },
            scales,
            interaction: { mode: 'index', intersect: false }
        };
    };

    const dashRef = useRef(null);

    useGSAP(() => {
        if (!analytics) return;
        const tl = gsap.timeline();
        tl.from('.metric-card', {
            y: 30,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out'
        })
            .from('.chart-container', {
                y: 40,
                opacity: 0,
                duration: 0.7,
                stagger: 0.12,
                ease: 'power3.out'
            }, '-=0.3');
    }, { scope: dashRef, dependencies: [!!analytics] });

    if (!analytics) return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--accent-cyan)' }}>Connecting to Biosensors...</div>;

    return (
        <div className="dashboard-grid" ref={dashRef}>
            {/* KPI Cards */}
            <MetricCard
                title="Grip Strength"
                value={analytics.currentGrip.toFixed(1)}
                unit="%"
                change={analytics.gripChange}
                icon={Zap}
            />
            <MetricCard
                title="Voice Intensity"
                value={analytics.currentMic}
                unit="dB"
                change={analytics.micChange}
                icon={Activity}
            />
            <MetricCard
                title="Body Temperature"
                value={analytics.currentTemp.toFixed(1)}
                unit="°C"
                change={analytics.tempChange}
                icon={Thermometer}
            />
            <div className="glass-panel metric-card grid-col-1">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '10px', background: 'rgba(52, 211, 153, 0.2)', borderRadius: '12px' }}>
                        <TrendingUp size={24} color={theme === 'light-professional' ? '#ffffff' : '#34d399'} />
                    </div>
                    <div>
                        <div className="metric-label">Health Score</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)', color: theme === 'light-professional' ? '#ffffff' : '#34d399' }}>
                            {analytics.currentScore.toFixed(1)}
                        </div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Motor • Bulbar • Temp</div>
                    </div>
                </div>
            </div>

            {/* Main Grip Chart */}
            <div className="glass-panel chart-container grid-col-4">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div>
                        <h3 style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>Motor Function Activity</h3>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Real-time 3.3V Sensor Stream</span>
                    </div>
                </div>
                <div className="canvas-wrapper">
                    <Line data={charts.grip} options={getChartOptions(true, 100)} />
                </div>
            </div>

            {/* Mic Chart */}
            <div className="glass-panel chart-container grid-col-4">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div>
                        <h3 style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>Bulbar Function Activity</h3>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Audio Spectrum Analysis</span>
                    </div>
                </div>
                <div className="canvas-wrapper">
                    <Line data={charts.mic} options={getChartOptions(true, null)} />
                </div>
            </div>

            {/* Temperature Chart */}
            <div className="glass-panel chart-container grid-col-4">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div>
                        <h3 style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Thermometer size={18} color="#fb923c" />
                            Body Temperature
                        </h3>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Real-time Thermal Monitoring (°C)</span>
                    </div>
                </div>
                <div className="canvas-wrapper">
                    <Line data={charts.temp} options={getChartOptions(true, null)} />
                </div>
            </div>

            {/* ALS Progression Score Chart (Moved to Bottom) */}
            <div className="glass-panel chart-container grid-col-4" style={{ height: '360px', background: theme === 'light-professional' ? 'linear-gradient(to bottom, #ffffff, #f0fdf4)' : 'linear-gradient(to bottom, #1c1c24, #064e3b22)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div>
                        <h3 style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Activity size={18} color="#34d399" />
                            ALS Progression Score (Time Series)
                        </h3>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Range 0-100 • Higher is Better • Real-time</span>
                    </div>
                </div>
                <div className="canvas-wrapper">
                    <Line data={charts.score} options={getChartOptions(true, 100)} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
