/**
 * Train Model Script
 * Generates synthetic data and trains a TensorFlow.js model for the dashboard.
 * Run with: node scripts/train_model.js
 */

import * as tf from '@tensorflow/tfjs';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// --- 1. Data Generation Helpers ---

// Shannon Entropy of activity distribution
const calculateEntropy = (data) => {
    const total = data.reduce((a, b) => a + b, 0);
    if (total === 0) return 0;

    let entropy = 0;
    for (const count of data) {
        if (count > 0) {
            const p = count / total;
            entropy -= p * Math.log2(p);
        }
    }
    return entropy;
};

// Variance of intervals (simplified as variance of counts per hour)
const calculateVariance = (data) => {
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const sqDiffs = data.map(n => Math.pow(n - mean, 2));
    const avgSqDiff = sqDiffs.reduce((a, b) => a + b, 0) / sqDiffs.length;
    return avgSqDiff;
};

// Diurnal adherence (Correlation with Sine Wave)
const calculateDiurnalScore = (data) => {
    const hours = data.length;
    let score = 0;
    for (let i = 0; i < hours; i++) {
        const expected = Math.max(0, Math.sin((i - 6) * Math.PI / 12)); // Peak at 12pm
        const actual = data[i] / (Math.max(...data) || 1);
        score += Math.abs(expected - actual);
    }
    return 1 - (score / hours); // Higher is better adherence
};

function generateSample(type) {
    const hours = 24;
    const data = [];

    // Parameters
    const isBot = type === 'bot';
    // Randomize bot types: 0 = spammer (high vol, low entropy), 1 = stealth (low vol, high entropy/random)
    const botType = Math.random() > 0.5 ? 'spammer' : 'stealth';

    for (let i = 0; i < hours; i++) {
        let count = 0;

        if (!isBot) {
            // Normal: Diurnal cycle + noise
            const hourOfDay = i % 24;
            const awake = Math.max(0, Math.sin((hourOfDay - 6) * Math.PI / 12));
            count = (awake * 10) + (Math.random() * 5);
            // Occasional scroll session
            if (Math.random() > 0.9) count += 15;
        } else {
            if (botType === 'spammer') {
                // High constant activity
                count = 50 + (Math.random() * 5);
            } else {
                // Stealth: Random bursts or flat lowline
                if (Math.random() > 0.8) count = 30 + (Math.random() * 10);
                else count = Math.random() * 2;
            }
        }
        data.push(Math.floor(count));
    }

    // Feature Extraction
    const features = [
        calculateEntropy(data),           // 0: Entropy
        calculateVariance(data),          // 1: Variance
        calculateDiurnalScore(data),      // 2: Diurnal Score
        data.reduce((a, b) => a + b, 0) / 24,   // 3: Avg Volume
    ];

    // Label: 0 = Normal, 1 = Bot
    const label = isBot ? 1 : 0;

    return { features, label };
}

// --- 2. Training Loop ---

async function run() {
    console.log('Generating dataset...');
    const numSamples = 2000;
    const trainData = [];
    const trainLabels = [];

    for (let i = 0; i < numSamples; i++) {
        const type = i % 2 === 0 ? 'normal' : 'bot';
        const sample = generateSample(type);
        trainData.push(sample.features);
        trainLabels.push(sample.label);
    }

    // Normalize Data (Simple MinMax scaling approximation involved here or just raw? 
    // Neural nets prefer normalized. Let's do simple normalization on the fly or let the net handle it with BatchRenorm? 
    // For simplicity, we'll keep raw but variance is huge. Let's log-transform variance.)

    const xs = tf.tensor2d(trainData.map(f => [
        f[0],                   // Entropy (0-5)
        Math.log1p(f[1]),       // Log Variance
        f[2],                   // Diurnal (0-1)
        Math.log1p(f[3])        // Log Volume
    ]));

    const ys = tf.tensor2d(trainLabels, [trainLabels.length, 1]);

    console.log('Creating model...');
    const model = tf.sequential();
    model.add(tf.layers.dense({ units: 16, activation: 'relu', inputShape: [4] }));
    model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' })); // Binary classification

    model.compile({
        optimizer: tf.train.adam(0.01),
        loss: 'binaryCrossentropy',
        metrics: ['accuracy']
    });

    console.log('Training...');
    await model.fit(xs, ys, {
        epochs: 50,
        batchSize: 32,
        shuffle: true,
        verbose: 1
    });

    console.log('Saving model...');

    // Save Handler for Node.js filesystem
    const savePath = path.join(__dirname, '../public/model');

    // Custom IO Handler to save as files
    const saveHandler = {
        save: async (modelArtifacts) => {
            if (!fs.existsSync(savePath)) fs.mkdirSync(savePath, { recursive: true });

            const weightData = Buffer.from(modelArtifacts.weightData);
            fs.writeFileSync(path.join(savePath, 'weights.bin'), weightData);

            // Remove huge binary string from JSON before saving
            // weightData is stored separately
            modelArtifacts.weightSpecs.forEach(spec => {
                // tfjs doesn't need path adjustment here usually if we load it right
            });

            // The model.json needs to point to weights.bin
            // We construct the JSON manually to be safe or use the artifacts
            const modelTopology = modelArtifacts.modelTopology;
            const format = modelArtifacts.format;
            const generatedBy = modelArtifacts.generatedBy;
            const convertedBy = modelArtifacts.convertedBy;
            const weightsManifest = [{
                paths: ['./weights.bin'],
                weights: modelArtifacts.weightSpecs
            }];

            const modelJSON = {
                modelTopology,
                format,
                generatedBy,
                convertedBy,
                weightsManifest
            };

            fs.writeFileSync(path.join(savePath, 'model.json'), JSON.stringify(modelJSON, null, 2));

            return {
                modelArtifactsInfo: {
                    dateSaved: new Date(),
                    modelTopologyType: 'JSON',
                }
            };
        }
    };

    await model.save(saveHandler);
    console.log('Model saved to public/model/');

    // Dispose tensors
    xs.dispose();
    ys.dispose();
}

run();
