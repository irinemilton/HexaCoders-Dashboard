/**
 * Stress Testing Engine
 * Enables continuous attack pattern generation for load testing
 */

export class StressTestRunner {
    constructor() {
        this.isRunning = false;
        this.isPaused = false;
        this.intervalId = null;
        this.metrics = {
            totalGenerated: 0,
            startTime: null,
            processingTimes: [],
            errors: 0
        };
        this.config = {
            speed: 'medium', // slow, medium, fast, extreme
            batchSize: 1,
            randomizeParams: true
        };
    }

    // Speed presets (ms between batches)
    getIntervalFromSpeed(speed) {
        const speeds = {
            slow: 2000,      // 0.5 detections/sec
            medium: 1000,    // 1 detection/sec
            fast: 500,       // 2 detections/sec
            extreme: 100     // 10 detections/sec
        };
        return speeds[speed] || speeds.medium;
    }

    // Generate random parameters for realistic variation
    generateRandomParams() {
        return {
            sophistication: Math.floor(Math.random() * 100),
            stealth: Math.floor(Math.random() * 100),
            intensity: Math.floor(Math.random() * 100)
        };
    }

    // Start stress test
    start(onGenerate, config = {}) {
        if (this.isRunning) return;

        this.config = { ...this.config, ...config };
        this.isRunning = true;
        this.isPaused = false;
        this.metrics = {
            totalGenerated: 0,
            startTime: Date.now(),
            processingTimes: [],
            errors: 0
        };

        const interval = this.getIntervalFromSpeed(this.config.speed);

        this.intervalId = setInterval(async () => {
            if (this.isPaused) return;

            const startTime = performance.now();

            try {
                // Generate batch
                for (let i = 0; i < this.config.batchSize; i++) {
                    const params = this.config.randomizeParams
                        ? this.generateRandomParams()
                        : {
                            sophistication: this.config.sophistication || 50,
                            stealth: this.config.stealth || 50,
                            intensity: this.config.intensity || 50
                        };

                    await onGenerate(params);
                    this.metrics.totalGenerated++;
                }

                const processingTime = performance.now() - startTime;
                this.metrics.processingTimes.push(processingTime);

                // Keep only last 100 measurements
                if (this.metrics.processingTimes.length > 100) {
                    this.metrics.processingTimes.shift();
                }
            } catch (error) {
                console.error('Stress test generation error:', error);
                this.metrics.errors++;
            }
        }, interval);
    }

    // Pause stress test
    pause() {
        this.isPaused = true;
    }

    // Resume stress test
    resume() {
        this.isPaused = false;
    }

    // Stop stress test
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        this.isPaused = false;
    }

    // Get current metrics
    getMetrics() {
        const avgProcessingTime = this.metrics.processingTimes.length > 0
            ? this.metrics.processingTimes.reduce((a, b) => a + b, 0) / this.metrics.processingTimes.length
            : 0;

        const elapsedSeconds = this.metrics.startTime
            ? (Date.now() - this.metrics.startTime) / 1000
            : 0;

        const detectionsPerSecond = elapsedSeconds > 0
            ? this.metrics.totalGenerated / elapsedSeconds
            : 0;

        return {
            totalGenerated: this.metrics.totalGenerated,
            avgProcessingTime: Math.round(avgProcessingTime),
            detectionsPerSecond: detectionsPerSecond.toFixed(2),
            errors: this.metrics.errors,
            elapsedSeconds: Math.round(elapsedSeconds),
            isRunning: this.isRunning,
            isPaused: this.isPaused
        };
    }

    // Update configuration
    updateConfig(config) {
        const wasRunning = this.isRunning;
        if (wasRunning) {
            this.stop();
        }
        this.config = { ...this.config, ...config };
        // Note: Caller needs to restart if they want new config to apply
    }
}
