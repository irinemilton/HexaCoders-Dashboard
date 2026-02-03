import { useState, useEffect, useRef } from 'react';
import { generateAttackPattern, generateProfileStats } from './lib/dreamer';
import { analyzeBehavior, loadModel } from './lib/detector';
import { detectionStore } from './lib/detectionStore';
import { StressTestRunner } from './lib/stressTest';
import { performanceMonitor } from './lib/performanceMonitor';
import { OverviewCards } from './components/OverviewCards';
import { BehaviorChart } from './components/BehaviorChart';
import { DreamerControls } from './components/DreamerControls';
import { DetectionTable } from './components/DetectionTable';
import { AlertPanel } from './components/AlertPanel';
import { AgencyDashboard } from './components/AgencyDashboard';
import { StressTestPanel } from './components/StressTestPanel';
import { ShieldCheck, Database, RefreshCw, LayoutDashboard, Download, Trash2 } from 'lucide-react';

function App() {
  // State
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({ totalAccounts: 0, highRiskDetected: 0, aiGeneratedScenarios: 0, avgConfidence: 0 });
  const [alerts, setAlerts] = useState([]);
  const [detectionResults, setDetectionResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [isHardening, setIsHardening] = useState(false);
  const [viewMode, setViewMode] = useState('DEFENSE_GRID'); // 'DEFENSE_GRID' | 'AGENCY'

  // Stress test instance
  const stressTestRef = useRef(null);

  // Initialize stress test runner
  useEffect(() => {
    stressTestRef.current = new StressTestRunner();
    return () => {
      if (stressTestRef.current) {
        stressTestRef.current.stop();
      }
    };
  }, []);

  // Initial Load
  useEffect(() => {
    // Load detection history
    const history = detectionStore.getAll();
    setDetectionResults(history);

    // Calculate stats from history
    const calculatedStats = detectionStore.getStats();
    setStats(calculatedStats);

    // Initialize model
    loadModel().then((m) => {
      setModelReady(!!m);
      if (m) {
        addAlert('system', 'AI Model loaded successfully [ONLINE]');
      }
      // Generate initial data once model is ready
      handleGenerate({ sophistication: 50, stealth: 50, intensity: 50 });
    });
  }, []);


  // Helper to add alerts
  const addAlert = (type, message) => {
    const newAlert = {
      id: Date.now(),
      type: type, // 'critical', 'warning', 'info', 'system'
      message: message,
      time: 'Just now'
    };
    setAlerts(prev => [newAlert, ...prev].slice(0, 20)); // Keep last 20
  };

  const handleGenerate = async (params) => {
    const startTime = performance.now();
    setIsGenerating(true);

    // 1. Generate Activity (Client-side simulation)
    const newData = generateAttackPattern(params.sophistication, params.stealth, params.intensity);
    setData(newData);

    // Generate Profile Stats (New Model Requirement)
    const profileStats = generateProfileStats(params.sophistication, params.stealth);

    // 2. Run AI Detector (Async Python Backend)
    // We pass true status (it Is an Attack) 
    // In real app, we wouldn't know. But here we generated it.

    // Simulate slight network/inference delay
    await new Promise(r => setTimeout(r, 600));

    const inferenceStart = performance.now();
    const result = await analyzeBehavior(newData, profileStats);
    const inferenceTime = performance.now() - inferenceStart;

    // Determine Status (Comparison with Ground Truth)
    // We generated a fake account, so if Risk > 50, we caught it.
    let status = 'Detected';
    if (result.riskScore < 50) {
      status = 'Missed'; // False Negative
    } else if (result.riskScore > 50 && result.confidence < 60) {
      status = 'Delayed';
    }

    const newResult = {
      type: 'AI-Generated Pattern',
      risk: result.riskScore,
      confidence: result.confidence,
      reasoning: result.reasoning,
      status: status,
      rawFeatures: result.features // For hardening
    };

    // Save to persistent storage
    detectionStore.save(newResult);

    // Update detection results (show latest first)
    setDetectionResults(prev => [newResult, ...prev].slice(0, 50));

    // Recalculate stats from storage
    const updatedStats = detectionStore.getStats();
    setStats(updatedStats);

    // Record performance
    const totalTime = performance.now() - startTime;
    performanceMonitor.recordDetection(totalTime, inferenceTime);

    // Trigger Alert if high risk
    if (result.riskScore > 80) {
      addAlert('critical', `High Risk Pattern: ${result.reasoning}`);
    }

    setIsGenerating(false);
  };

  // Hardening Loop: "Flag"
  const handleHardening = () => {
    // Find "Missed" items
    const missed = detectionResults.filter(r => r.status === 'Missed');
    if (missed.length === 0) {
      addAlert('info', 'No "Missed" detections found to harden against.');
      return;
    }

    // Save to local storage for "Pretraining"
    const current = JSON.parse(localStorage.getItem('adversarial_dataset') || '[]');
    const newEntries = missed.map(m => ({
      features: m.rawFeatures,
      label: 1, // It WAS a bot 
      timestamp: Date.now()
    }));

    localStorage.setItem('adversarial_dataset', JSON.stringify([...current, ...newEntries]));

    setIsHardening(true);
    setTimeout(() => setIsHardening(false), 2000); // 2s animation

    addAlert('system', `Hardening: ${newEntries.length} Adversarial Examples added to Training Queue.`);
  };

  // Stress Test Configuration Handler
  const handleStressTestConfig = (config) => {
    if (stressTestRef.current) {
      stressTestRef.current.updateConfig(config);
    }
  };

  // Start Stress Test
  const startStressTest = () => {
    if (stressTestRef.current && !stressTestRef.current.isRunning) {
      addAlert('system', 'Stress Test initiated - Continuous generation active');
      stressTestRef.current.start(handleGenerate, stressTestRef.current.config);
    }
  };

  // Stop Stress Test
  const stopStressTest = () => {
    if (stressTestRef.current) {
      stressTestRef.current.stop();
      addAlert('info', 'Stress Test terminated');
    }
  };

  // Clear all data
  const handleClearData = () => {
    console.log('Clear Data button clicked');
    if (window.confirm('Clear all detection history? This cannot be undone.')) {
      console.log('User confirmed, clearing data...');
      detectionStore.clear();
      setDetectionResults([]);
      setStats({ totalAccounts: 0, highRiskDetected: 0, aiGeneratedScenarios: 0, avgConfidence: 0 });
      setAlerts([]);
      addAlert('warning', 'All detection history cleared');
      console.log('Data cleared successfully');
    } else {
      console.log('User cancelled clear operation');
    }
  };

  // Export data
  const handleExport = (format) => {
    console.log('Export button clicked, format:', format);
    if (format === 'json') {
      detectionStore.exportJSON();
      addAlert('info', 'Detection log exported as JSON');
    } else if (format === 'csv') {
      detectionStore.exportCSV();
      addAlert('info', 'Detection log exported as CSV');
    }
  };

  return (
    <div className="h-screen w-screen bg-transparent text-cyan-50 font-mono selection:bg-cyan-500/30 overflow-hidden relative flex flex-col p-4">
      {/* Vignette Overlay */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] z-0"></div>

      <div className="flex-1 flex flex-col min-h-0 space-y-4 relative z-10 max-w-[1920px] mx-auto w-full">

        {viewMode === 'AGENCY' ? (
          <AgencyDashboard onBack={() => setViewMode('DEFENSE_GRID')} />
        ) : (
          <>
            {/* Header */}
            <header className="flex-none flex justify-between items-end border-b border-cyan-900/50 pb-2 bg-slate-950/80 backdrop-blur-md tech-border p-4 relative z-50 pointer-events-auto">
              <div>
                <div className="text-[10px] text-cyan-600 tracking-[0.2em] mb-1">SYSTEM_ID: HX_CDRS_V1.0</div>
                <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 flex items-center gap-3 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
                  <ShieldCheck className="h-8 w-8 text-cyan-400" />
                  HEXACODERS
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <span className="h-[1px] w-12 bg-cyan-500/50"></span>
                  <span className="text-xs font-bold text-cyan-500 uppercase tracking-widest">
                    Gen-AI Defense Grid {modelReady ? "[ONLINE]" : "[LOADING MODEL...]"}
                  </span>
                </div>
              </div>

              <div className="flex gap-8 items-center">
                <button
                  onClick={() => {
                    console.log("Switching to Agency Mode");
                    setViewMode('AGENCY');
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-amber-500/30 bg-amber-900/10 text-amber-500 hover:bg-amber-900/30 transition-colors cursor-pointer active:scale-95"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="text-xs font-bold">AGENCY_CMD</span>
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleExport('json')}
                    className="p-2 border border-cyan-500/30 bg-cyan-900/10 text-cyan-400 hover:bg-cyan-900/30 transition-colors cursor-pointer active:scale-95"
                    title="Export as JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleClearData}
                    className="p-2 border border-red-500/30 bg-red-900/10 text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer active:scale-95"
                    title="Clear All Data"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleHardening}
                  disabled={isHardening}
                  className={`flex items-center gap-2 px-4 py-2 border transition-all duration-300 group relative overflow-hidden font-bold tracking-wider cursor-pointer active:scale-95 ${isHardening
                    ? "bg-cyan-400 border-cyan-200 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.8)] scale-105"
                    : "bg-cyan-900/30 border-cyan-500/30 hover:bg-cyan-800/50 text-cyan-400"
                    }`}
                >
                  {/* Scanline effect during activation */}
                  {isHardening && (
                    <div className="absolute inset-0 bg-white/20 -translate-x-full animate-[shimmer_0.5s_infinite]" />
                  )}

                  <Database className={`w-4 h-4 transition-transform ${isHardening ? "animate-bounce text-slate-900" : "group-hover:rotate-12"}`} />
                  <span className="text-xs relative z-10">
                    {isHardening ? "UPLOADING DATA..." : "INITIATE_HARDENING"}
                  </span>
                </button>

                <div className="text-right hidden md:block">
                  <div className="text-[10px] text-cyan-700 font-mono mb-1 tracking-widest">NETWORK_STATUS</div>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="w-1.5 h-1.5 bg-cyan-500"></span>
                    <span className="w-1.5 h-1.5 bg-cyan-500"></span>
                    <span className="w-1.5 h-1.5 bg-cyan-500 animate-pulse"></span>
                    <span className="w-1.5 h-1.5 bg-cyan-900"></span>
                  </div>
                </div>
              </div>
            </header>

            {/* Top Cards */}
            <div className="flex-none">
              <OverviewCards stats={stats} />
            </div>

            {/* Middle Section */}
            <div className="flex-[3] min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-2">
              <div className="lg:col-span-1 h-full min-h-0 flex flex-col gap-2">
                <div className="flex-1 min-h-0">
                  <DreamerControls
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                  />
                </div>
                <div className="flex-1 min-h-0">
                  <StressTestPanel
                    stressTest={{
                      start: startStressTest,
                      stop: stopStressTest,
                      pause: () => stressTestRef.current?.pause(),
                      resume: () => stressTestRef.current?.resume(),
                      getMetrics: () => stressTestRef.current?.getMetrics() || {}
                    }}
                    onConfigChange={handleStressTestConfig}
                  />
                </div>
              </div>
              <div className="lg:col-span-2 h-full min-h-0">
                <BehaviorChart data={data} />
              </div>
            </div>

            {/* Bottom Panel */}
            <div className="flex-[2] min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2 pb-2">
              <DetectionTable
                results={detectionResults}
                onReport={(row) => {
                  const newAlert = {
                    id: Date.now(),
                    type: 'system',
                    message: `INCIDENT DISPATCHED TO AGENCY: ${row.type}`,
                    time: 'Just now'
                  };
                  setAlerts(prev => [newAlert, ...prev]);
                }}
              />
              <AlertPanel alerts={alerts} />
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default App;
