/**
 * Dreamer Engine - Synthetic Attack Generator
 * Generates behavioral time-series data for fake accounts.
 */

// Helper to generate a time series
export const generateAttackPattern = (sophistication, stealth, intensity) => {
    const data = [];
    const hours = 24;
    const now = new Date();

    // Sophistication affects the regularity of the pattern
    // Low sophistication = fast, robotic, repetitive
    // High sophistication = pauses, random, human-like

    // Stealth affects the noise and "blending in"
    // Low stealth = obvious spikes
    // High stealth = low volume, spread out

    // Intensity affects the magnitude of posts/interactions

    for (let i = 0; i < hours; i++) {
        const time = new Date(now.getTime() - (hours - i) * 60 * 60 * 1000);
        const hourLabel = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let basePosts = 0;
        let baseInteractions = 0;

        // Base Activity: Sine wave to simulate diurnal cycle (humans sleep)
        // Attackers might ignore this if sophistication is low
        const hourOfDay = time.getHours();
        const humanFactor = Math.max(0, Math.sin((hourOfDay - 6) * Math.PI / 12));

        // Attack Logic
        if (sophistication < 50) {
            // dumb bot: constant high rate or simple on/off
            basePosts = (intensity / 10) + (Math.random() * 5);
            baseInteractions = (intensity / 5) + (Math.random() * 10);
        } else {
            // smart bot: mimics human cycle but with bursts
            basePosts = humanFactor * (intensity / 20) + (Math.random() * 2);
            baseInteractions = humanFactor * (intensity / 10) + (Math.random() * 5);
        }

        // Bursts (Attacks)
        // Stealthy attacks avoid huge spikes
        const isBurstHour = Math.random() > (stealth / 100);
        if (isBurstHour && i % 4 === 0) { // arbitrary burst interval
            const burstMultiplier = (100 - stealth) / 10; // Less stealth = bigger bursts
            basePosts += burstMultiplier * 5;
            baseInteractions += burstMultiplier * 10;
        }

        data.push({
            time: hourLabel,
            posts: Math.floor(Math.max(0, basePosts)),
            interactions: Math.floor(Math.max(0, baseInteractions)),
            // Historical baseline for comparison (static-ish)
            historicalPosts: Math.floor(Math.max(0, Math.sin((i) * 0.5) * 10 + 5)),
        });
    }

    return data;
};

export const generateProfileStats = (sophistication, stealth) => {
    // Generates static profile features for the Random Forest model
    // Features: Followers, Friends, Statuses

    // Logic based on User's description:
    // Human: Balanced ratio or Followers > Friends
    // Bot: Follows thousands (Friends high), few Followers. Low Reputation.

    const isBot = Math.random() > 0.5; // This is just for the "Target" label, 
    // but in "Generate Attack", we are assuming we ARE generating an attack (Bot).
    // so we should generate BOT-like stats, but modulated by sophistication.

    // Sophistication 0 = Obvious Bot
    // Sophistication 100 = Perfect Human Mimic

    let followers, friends, statuses;

    if (sophistication < 30) {
        // Obvious Bot: Mass follower
        friends = 2000 + Math.random() * 5000;
        followers = Math.random() * 50;
        statuses = 50 + Math.random() * 10000; // Spamming?
    } else if (sophistication < 70) {
        // Average Bot: Trying to look real
        friends = 500 + Math.random() * 1000;
        followers = 100 + Math.random() * 200; // Still low ratio
        statuses = 100 + Math.random() * 500;
    } else {
        // Sophisticated Bot: Mimics human ratio
        // 1:1 ratio or positive reputation
        const base = 200 + Math.random() * 500;
        friends = base;
        followers = base * (0.8 + Math.random() * 0.4); // 0.8x to 1.2x
        statuses = 500 + Math.random() * 2000;
    }

    // Stealth modulation
    if (stealth > 80) {
        // Low volume
        statuses = Math.random() * 50;
    }

    return {
        followers_count: Math.floor(followers),
        friends_count: Math.floor(friends),
        statuses_count: Math.floor(statuses)
    };
};
