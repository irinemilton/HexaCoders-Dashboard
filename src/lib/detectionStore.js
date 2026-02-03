/**
 * Detection History Storage
 * Manages persistent storage of detection results
 */

const STORAGE_KEY = 'hexacoders_detection_history';
const MAX_HISTORY_SIZE = 1000;

export const detectionStore = {
    // Save detection to history
    save(detection) {
        const history = this.getAll();
        const entry = {
            ...detection,
            id: Date.now() + Math.random(), // Unique ID
            timestamp: new Date().toISOString()
        };

        const updated = [entry, ...history].slice(0, MAX_HISTORY_SIZE);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return entry;
    },

    // Get all detections
    getAll() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading detection history:', error);
            return [];
        }
    },

    // Get statistics from history
    getStats() {
        const history = this.getAll();

        if (history.length === 0) {
            return {
                totalAccounts: 0,
                highRiskDetected: 0,
                aiGeneratedScenarios: 0,
                avgConfidence: 0
            };
        }

        const highRisk = history.filter(d => d.risk > 70).length;
        const totalConfidence = history.reduce((sum, d) => sum + (d.confidence || 0), 0);

        return {
            totalAccounts: history.length,
            highRiskDetected: highRisk,
            aiGeneratedScenarios: history.length,
            avgConfidence: Math.floor(totalConfidence / history.length)
        };
    },

    // Clear all history
    clear() {
        localStorage.removeItem(STORAGE_KEY);
    },

    // Export as JSON
    exportJSON() {
        const history = this.getAll();
        const dataStr = JSON.stringify(history, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `hexacoders_detections_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    // Export as CSV
    exportCSV() {
        const history = this.getAll();

        if (history.length === 0) {
            alert('No detection data to export');
            return;
        }

        // CSV Headers
        const headers = ['Timestamp', 'Type', 'Risk Score', 'Confidence', 'Status', 'Reasoning'];

        // CSV Rows
        const rows = history.map(d => [
            d.timestamp || '',
            d.type || '',
            d.risk || 0,
            d.confidence || 0,
            d.status || '',
            `"${(d.reasoning || '').replace(/"/g, '""')}"` // Escape quotes
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `hexacoders_detections_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};
