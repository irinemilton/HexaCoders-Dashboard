/**
 * Performance Monitoring
 * Tracks system performance metrics
 */
import * as tf from '@tensorflow/tfjs';

export class PerformanceMonitor {
    constructor() {
        this.metrics = {
            detectionTimes: [],
            inferenceTimes: [],
            totalDetections: 0,
            startTime: Date.now()
        };
    }

    // Record detection processing time
    recordDetection(processingTimeMs, inferenceTimeMs) {
        this.metrics.detectionTimes.push(processingTimeMs);
        this.metrics.inferenceTimes.push(inferenceTimeMs);
        this.metrics.totalDetections++;

        // Keep only last 100 measurements
        if (this.metrics.detectionTimes.length > 100) {
            this.metrics.detectionTimes.shift();
            this.metrics.inferenceTimes.shift();
        }
    }

    // Get current performance metrics
    getMetrics() {
        const avgDetectionTime = this.metrics.detectionTimes.length > 0
            ? this.metrics.detectionTimes.reduce((a, b) => a + b, 0) / this.metrics.detectionTimes.length
            : 0;

        const avgInferenceTime = this.metrics.inferenceTimes.length > 0
            ? this.metrics.inferenceTimes.reduce((a, b) => a + b, 0) / this.metrics.inferenceTimes.length
            : 0;

        const elapsedSeconds = (Date.now() - this.metrics.startTime) / 1000;
        const throughput = elapsedSeconds > 0 ? this.metrics.totalDetections / elapsedSeconds : 0;

        // TensorFlow.js memory info
        const memoryInfo = tf.memory();

        return {
            avgDetectionTime: Math.round(avgDetectionTime),
            avgInferenceTime: Math.round(avgInferenceTime),
            throughput: throughput.toFixed(2),
            totalDetections: this.metrics.totalDetections,
            tensorCount: memoryInfo.numTensors,
            memoryMB: (memoryInfo.numBytes / 1024 / 1024).toFixed(2)
        };
    }

    // Reset metrics
    reset() {
        this.metrics = {
            detectionTimes: [],
            inferenceTimes: [],
            totalDetections: 0,
            startTime: Date.now()
        };
    }
}

export const performanceMonitor = new PerformanceMonitor();
