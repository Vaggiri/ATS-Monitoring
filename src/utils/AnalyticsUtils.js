/**
 * Analytics Utility Functions for ALS Monitor
 */

// Calculate Mean
export const calculateMean = (data) => {
    if (!data || data.length === 0) return 0;
    const sum = data.reduce((acc, val) => acc + val, 0);
    return sum / data.length;
};

// Calculate Standard Deviation
export const calculateStdDev = (data) => {
    if (!data || data.length < 2) return 0;
    const mean = calculateMean(data);
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (data.length - 1);
    return Math.sqrt(variance);
};

// Calculate Slope (Trend)
export const calculateSlope = (yValues) => {
    if (yValues.length < 2) return 0;
    const n = yValues.length;
    const xValues = Array.from({ length: n }, (_, i) => i);
    const sumX = xValues.reduce((a, b) => a + b, 0);
    const sumY = yValues.reduce((a, b) => a + b, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
    const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
};

// --- NEW FEATURES ---

// Key Stats (Min, Max, Avg)
export const calculateKeyStats = (data) => {
    if (!data || data.length === 0) return { min: 0, max: 0, avg: 0 };
    return {
        min: Math.min(...data),
        max: Math.max(...data),
        avg: calculateMean(data)
    };
};

/*
 * Group Data by Time Period
 * @param {Array} rawData - Array of objects with { timestamp (seconds), grip_volts }
 * @param {String} period - 'hour' | 'day'
 */
export const aggregateDataByPeriod = (rawData, period = 'hour') => {
    const groups = {};

    rawData.forEach(item => {
        const date = new Date(item.timestamp * 1000);
        let key;

        if (period === 'day') {
            // Key: "Mon", "Tue" etc or Date string
            key = date.toLocaleDateString([], { weekday: 'short', day: 'numeric' });
        } else {
            // Default Hour: 0-23
            key = date.getHours();
        }

        if (!groups[key]) {
            groups[key] = { sum: 0, count: 0, min: 999, max: 0 };
        }

        const pct = Math.min((Number(item.grip_volts) / 3.3) * 100, 100);
        groups[key].sum += pct;
        groups[key].count += 1;
        groups[key].min = Math.min(groups[key].min, pct);
        groups[key].max = Math.max(groups[key].max, pct);
    });

    // Convert to Array
    return Object.keys(groups).map(key => ({
        label: period === 'hour' ? `${key}:00` : key,
        avg: groups[key].sum / groups[key].count,
        min: groups[key].min,
        max: groups[key].max,
        // For sorting logic, you might need raw value
        rawKey: period === 'hour' ? parseInt(key) : key
    })).sort((a, b) => {
        if (period === 'hour') return a.rawKey - b.rawKey;
        return 0; // Days might rely on insertion order or need more complex sort
    });
};

// Calculate Temperature Wellness Score (0-100)
// Normal body temp ~37°C. Deviation reduces score.
export const calculateTemperatureScore = (tempC) => {
    if (tempC == null || isNaN(tempC)) return 50; // Neutral fallback
    const deviation = Math.abs(tempC - 37.0);
    // Each 1°C deviation loses ~20 points, capped at 0
    return Math.max(0, Math.min(100, 100 - (deviation * 20)));
};

// Calculate Composite ALS Score (0-100)
// Combines Motor (Grip), Bulbar (Mic), and Temperature
export const calculateALSScore = (gripPct, micRaw, tempC) => {
    const micScore = Math.min(Math.max(micRaw, 0), 100);
    const tempScore = calculateTemperatureScore(tempC);

    // Weighting: 50% Motor, 30% Bulbar, 20% Temperature
    return (gripPct * 0.5) + (micScore * 0.3) + (tempScore * 0.2);
};
