/**
 * Mock Detector Logic
 * Analyzes behavioral patterns to assign risk scores.
 */

export const analyzeBehavior = (patternData, sophistication, stealth) => {
    // In a real system, this would run ML inference on the patternData.
    // Here, we simulate the *result* of that inference based on the generation params.

    // Higher sophistication = Lower Confidence
    // Higher Stealth = Lower Risk Score (harder to see impact) OR delayed detection

    // Base Detection Capability (The "Pre-trained Model")
    const detectorCapability = 80; // Fixed capacity

    // Calculate Detection Probability
    const difficulty = (sophistication * 0.6) + (stealth * 0.4);
    const detectionChance = detectorCapability - difficulty;

    // Simulation Results
    let confidence = Math.max(10, Math.min(99, detectionChance + (Math.random() * 10)));
    let riskScore = 0;

    // Risk Calculation
    // High intensity attacks even if sophisticated are high risk if detected
    const totalVolume = patternData.reduce((acc, curr) => acc + curr.posts + curr.interactions, 0);
    riskScore = Math.min(100, (totalVolume / 10) * (1 - (stealth / 200))); // Stealth reduces apparent risk until too late

    // Status logic
    let status = 'Detected';
    if (confidence < 40) {
        status = 'Missed';
    } else if (confidence < 70) {
        status = 'Delayed';
    }

    // Formatting for display
    return {
        riskScore: Math.floor(riskScore),
        confidence: Math.floor(confidence),
        status,
        timestamp: new Date().toISOString()
    };
};
