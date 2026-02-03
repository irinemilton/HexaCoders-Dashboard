/**
 * Real AI Detector Logic
 * Connects to local Python Flask Backend for inference.
 */

export const loadModel = async () => {
    // Health check the Python server
    try {
        const res = await fetch('http://localhost:5000/health');
        const data = await res.json();
        return data.status === 'online';
    } catch (e) {
        console.error("Model Server Offline:", e);
        return false;
    }
};

export const analyzeBehavior = async (patternData, profileData) => {
    // 1. Prepare Data
    // We need profile stats (Followers, Friends, Statuses)
    // If not provided (e.g. from old calls), default to some values or extract from pattern if possible?
    // Since patternData is just time series, we rely on profileData being passed.

    const payload = profileData || {
        followers_count: 0,
        friends_count: 0,
        statuses_count: 0
    };

    try {
        // 2. Call Python Backend
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status}`);
        }

        const result = await response.json();

        // 3. Map to Frontend Format
        return {
            riskScore: result.riskScore,
            confidence: result.confidence,
            reasoning: result.reasoning,
            features: [
                result.features.followers,
                result.features.friends,
                result.features.statuses,
                result.features.reputation
            ],
            rawPrediction: result.isBot ? 1 : 0,
            timestamp: new Date().toISOString()
        };

    } catch (e) {
        console.error("Inference Failed:", e);
        return {
            riskScore: 50,
            confidence: 0,
            reasoning: "Model Offline - Connection Failed",
            features: [0, 0, 0, 0],
            rawPrediction: 0,
            timestamp: new Date().toISOString()
        };
    }
};
