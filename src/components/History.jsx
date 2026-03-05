import { useEffect, useState, useMemo, useRef } from 'react';
import { db } from '../firebase';
import { ref, onValue, query, limitToLast } from 'firebase/database';
import { Calendar, Download, Filter, Search, ChevronDown, Activity, TrendingUp, TrendingDown, PieChart, Thermometer } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { calculateKeyStats, calculateStdDev, aggregateDataByPeriod, calculateALSScore } from '../utils/AnalyticsUtils';
import { useTheme } from '../context/ThemeContext';
import { Chart as ChartJS, BarElement, ArcElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

// --- Sub-Components ---
const SummaryCard = ({ title, value, unit, subtext, icon: Icon, color }) => {
    return (
        <div className="glass-panel metric-card" style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                    <div className="metric-label">{title}</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {value}<span style={{ fontSize: '1rem', opacity: 0.7 }}>{unit}</span>
                    </div>
                </div>
                {Icon && <div className="metric-icon-bg">
                    <Icon className="metric-icon" size={24} />
                </div>}
            </div>
            {subtext && <div style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '0.5rem' }}>{subtext}</div>}
        </div>
    );
};

const HistoryPage = () => {
    // Data State
    const [historyData, setHistoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'Optimal', 'Weak'

    // Theme
    const { theme } = useTheme();
    const histRef = useRef(null);
    // HIGH CONTRAST COLORS
    const textColor = theme === 'light-professional' ? '#0f172a' : '#f8fafc';
    const subTextColor = theme === 'light-professional' ? '#334155' : '#cbd5e1';
    const gridColor = theme === 'light-professional' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';

    useEffect(() => {
        const historyRef = query(ref(db, 'als_data'), limitToLast(1000));
        const unsubscribe = onValue(historyRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const entries = Object.entries(data).map(([key, val]) => ({
                    id: key,
                    ...val,
                    timestampObj: new Date(val.timestamp * 1000),
                    gripPct: Math.min((Number(val.grip_volts) / 3.3) * 100, 100),
                    gripVolts: Number(val.grip_volts),
                    micRaw: Number(val.mic_level),
                    tempC: Number(val.temperature_c || 0),
                    status: (Number(val.grip_volts) / 3.3) * 100 > 80 ? 'Optimal' : 'Weak'
                }));
                entries.sort((a, b) => b.timestamp - a.timestamp);
                setHistoryData(entries);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // Filtered & Aggregated Data
    const { filteredData, analytics } = useMemo(() => {
        if (!historyData.length) return { filteredData: [], analytics: null };

        // 1. Filter
        let filtered = historyData;

        if (dateRange.start) {
            const startDate = new Date(dateRange.start);
            filtered = filtered.filter(d => d.timestampObj >= startDate);
        }
        if (dateRange.end) {
            const endDate = new Date(dateRange.end);
            endDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter(d => d.timestampObj <= endDate);
        }
        if (statusFilter !== 'All') {
            filtered = filtered.filter(d => d.status === statusFilter);
        }

        // 2. Compute Analytics on Filtered Data
        if (filtered.length === 0) return { filteredData: [], analytics: null };

        const gripValues = filtered.map(d => d.gripPct);
        const tempValues = filtered.map(d => d.tempC);
        const stats = calculateKeyStats(gripValues);
        const tempStats = calculateKeyStats(tempValues);
        const stdDev = calculateStdDev(gripValues);
        const hourly = aggregateDataByPeriod(filtered, 'hour');

        // Distribution Stats
        const optimalCount = filtered.filter(d => d.status === 'Optimal').length;
        const weakCount = filtered.filter(d => d.status === 'Weak').length;

        // Progression Score Series (Reversed for Chart: Oldest -> Newest)
        const reversedForChart = [...filtered].reverse();
        const scoreSeries = {
            labels: reversedForChart.map(d => d.timestampObj.toLocaleDateString() + ' ' + d.timestampObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
            data: reversedForChart.map(d => calculateALSScore(d.gripPct, d.micRaw))
        };

        return {
            filteredData: filtered,
            analytics: {
                stats,
                tempStats,
                stdDev,
                hourly,
                distribution: { optimal: optimalCount, weak: weakCount },
                scoreSeries
            }
        };

    }, [historyData, dateRange, statusFilter]);

    const exportCSV = () => {
        if (!filteredData.length) return;
        const headers = ["Timestamp,Status,Grip_Percent,Grip_Volts,Mic_Level,Temperature_C\n"];
        const rows = filteredData.map(d =>
            `${d.timestampObj.toISOString()},${d.status},${d.gripPct.toFixed(1)},${d.gripVolts.toFixed(3)},${d.micRaw},${d.tempC.toFixed(1)}`
        );
        const blob = new Blob([headers + rows.join("\n")], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `als_history_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    useGSAP(() => {
        if (!analytics) return;
        const tl = gsap.timeline();
        tl.from('.history-header-anim', {
            y: -20,
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out'
        })
            .from('.history-summary-card', {
                y: 30,
                opacity: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: 'power3.out'
            }, '-=0.2')
            .from('.charts-grid', {
                y: 30,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out'
            }, '-=0.2')
            .from('.history-container', {
                y: 30,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out'
            }, '-=0.3');
    }, { scope: histRef, dependencies: [!!analytics] });

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading session history...</div>;

    return (
        <div style={{ width: '100%' }} ref={histRef}>
            {/* Header section with Title and Export */}
            <div className="history-header-anim" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Session History</h2>
                    <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)' }}>Comprehensive data archive</p>
                </div>
                <button onClick={exportCSV} className="btn-primary">
                    <Download size={16} /> Export CSV
                </button>
            </div>

            {/* Filters Bar */}
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '2rem' }}>
                <div className="filters-bar" style={{ margin: 0 }}>
                    <div className="filter-group" style={{ padding: '0.5rem' }}>
                        <Calendar size={16} color={theme === 'light-professional' ? '#64748b' : '#94a3b8'} />
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>From:</span>
                        <input
                            type="date"
                            className="filter-input"
                            value={dateRange.start}
                            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                        />
                    </div>
                    <div className="filter-group" style={{ padding: '0.5rem' }}>
                        <Calendar size={16} color={theme === 'light-professional' ? '#64748b' : '#94a3b8'} />
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>To:</span>
                        <input
                            type="date"
                            className="filter-input"
                            value={dateRange.end}
                            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                        />
                    </div>
                    <div className="filter-group" style={{ padding: '0.5rem' }}>
                        <Filter size={16} color={theme === 'light-professional' ? '#64748b' : '#94a3b8'} />
                        <select
                            className="filter-input"
                            style={{ width: '100%', cursor: 'pointer' }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Optimal">Optimal Only</option>
                            <option value="Weak">Weak Only</option>
                        </select>
                        <ChevronDown size={14} style={{ marginLeft: -25, pointerEvents: 'none', color: 'var(--text-secondary)' }} />
                    </div>

                    {filteredData.length > 0 && (
                        <div style={{ marginLeft: 'auto', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Showing <strong>{filteredData.length}</strong> records
                        </div>
                    )}
                </div>
            </div>

            {/* Content Area */}
            {analytics ? (
                <>
                    {/* 1. Summary Cards */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                        <div className="history-summary-card" style={{ flex: 1, minWidth: '180px' }}>
                            <SummaryCard
                                title="Peak Grip"
                                value={analytics.stats.max.toFixed(1)}
                                unit="%"
                                icon={TrendingUp}
                                color="#34d399"
                                subtext="Highest recorded"
                            />
                        </div>
                        <div className="history-summary-card" style={{ flex: 1, minWidth: '180px' }}>
                            <SummaryCard
                                title="Average Grip"
                                value={analytics.stats.avg.toFixed(1)}
                                unit="%"
                                icon={Activity}
                                color="#38bdf8"
                                subtext="Mean performance"
                            />
                        </div>
                        <div className="history-summary-card" style={{ flex: 1, minWidth: '180px' }}>
                            <SummaryCard
                                title="Stability Index"
                                value={(100 - analytics.stdDev).toFixed(1)}
                                unit=""
                                icon={TrendingDown}
                                color="#c084fc"
                                subtext={`Std Dev: ${analytics.stdDev.toFixed(2)}`}
                            />
                        </div>
                        <div className="history-summary-card" style={{ flex: 1, minWidth: '180px' }}>
                            <SummaryCard
                                title="Avg Temp"
                                value={analytics.tempStats.avg.toFixed(1)}
                                unit="°C"
                                icon={Thermometer}
                                color="#fb923c"
                                subtext={`Range: ${analytics.tempStats.min.toFixed(1)} – ${analytics.tempStats.max.toFixed(1)}°C`}
                            />
                        </div>
                    </div>

                    {/* 2. Charts Section Grid */}
                    <div className="charts-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        {/* Bar Chart */}
                        <div className="glass-panel chart-container">
                            <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Hourly Activity Distribution</h3>
                            <div className="canvas-wrapper">
                                <Bar
                                    data={{
                                        labels: analytics.hourly.map(h => h.label),
                                        datasets: [{
                                            label: 'Avg Grip Strength (%)',
                                            data: analytics.hourly.map(h => h.avg),
                                            backgroundColor: theme === 'light-professional' ? 'rgba(14, 165, 233, 0.6)' : 'rgba(56, 189, 248, 0.6)',
                                            borderRadius: 4,
                                            hoverBackgroundColor: '#38bdf8'
                                        }]
                                    }}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        scales: {
                                            y: {
                                                grid: { color: gridColor },
                                                ticks: { color: subTextColor, font: { family: 'JetBrains Mono', weight: 500 } }
                                            },
                                            x: {
                                                grid: { display: false },
                                                ticks: { color: subTextColor, font: { family: 'JetBrains Mono', weight: 500 } }
                                            }
                                        },
                                        plugins: { legend: { display: false } }
                                    }}
                                />
                            </div>
                        </div>

                        {/* Doughnut Chart */}
                        <div className="glass-panel chart-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Status Distribution</h3>
                                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#34d399' }}></div> Optimal
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f87171' }}></div> Weak
                                    </div>
                                </div>
                            </div>
                            <div className="canvas-wrapper" style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
                                <div style={{ width: '80%', height: '100%' }}>
                                    <Doughnut
                                        data={{
                                            labels: ['Optimal', 'Weak'],
                                            datasets: [{
                                                data: [analytics.distribution.optimal, analytics.distribution.weak],
                                                backgroundColor: ['#34d399', '#f87171'],
                                                borderColor: 'transparent',
                                                hoverOffset: 4
                                            }]
                                        }}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: { display: false },
                                                tooltip: {
                                                    callbacks: {
                                                        label: (item) => ` ${item.label}: ${item.raw} readings`
                                                    },
                                                    backgroundColor: theme === 'light-professional' ? 'rgba(255,255,255,0.95)' : 'rgba(30,30,40,0.95)',
                                                    titleColor: theme === 'light-professional' ? '#0f172a' : '#ffffff',
                                                    bodyColor: theme === 'light-professional' ? '#334155' : '#cbd5e1',
                                                    borderColor: theme === 'light-professional' ? '#e2e8f0' : 'rgba(255,255,255,0.1)',
                                                    borderWidth: 1,
                                                }
                                            },
                                            cutout: '70%',
                                        }}
                                    />
                                    {/* Center Text */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        textAlign: 'center',
                                        pointerEvents: 'none'
                                    }}>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {Math.round((analytics.distribution.optimal / (analytics.distribution.optimal + analytics.distribution.weak || 1)) * 100)}%
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Optimal</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 4. Detailed Data Table */}
                    <div className="glass-panel history-container" style={{ padding: '0 1rem', overflow: 'hidden' }}>
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Timestamp</th>
                                        <th>Status</th>
                                        <th>Grip Strength (%)</th>
                                        <th>Raw Sensor (V)</th>
                                        <th>Mic Intensity (dB)</th>
                                        <th>Temperature (°C)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.map((row) => (
                                        <tr key={row.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{ color: 'var(--text-secondary)' }}>{row.timestampObj.toLocaleDateString()}</span>
                                                    <span style={{ fontFamily: 'var(--font-mono)' }}>{row.timestampObj.toLocaleTimeString()}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={row.status === 'Optimal' ? 'trend-positive' : 'trend-negative'}>
                                                    {row.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <div style={{ flex: 1, maxWidth: '80px', height: '4px', background: 'rgba(125,125,125,0.2)', borderRadius: '2px' }}>
                                                        <div style={{ height: '100%', borderRadius: '2px', width: `${row.gripPct}%`, background: row.gripPct > 50 ? '#38bdf8' : '#f87171' }}></div>
                                                    </div>
                                                    <span style={{ minWidth: '40px' }}>{row.gripPct.toFixed(1)}%</span>
                                                </div>
                                            </td>
                                            <td>{row.gripVolts.toFixed(3)} V</td>
                                            <td>{row.micRaw}</td>
                                            <td>
                                                <span style={{ fontFamily: 'var(--font-mono)', color: row.tempC > 38 ? 'var(--status-negative)' : row.tempC < 36 ? '#38bdf8' : 'var(--status-positive)' }}>
                                                    {row.tempC.toFixed(1)}°C
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Search size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <p>No records found matching your filters.</p>
                    <button onClick={() => { setDateRange({ start: '', end: '' }); setStatusFilter('All'); }} className="btn-ghost" style={{ margin: '0 auto' }}>
                        Clear Filters
                    </button>
                </div>
            )
            }
        </div >
    );
};

export default HistoryPage;
