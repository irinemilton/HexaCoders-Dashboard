import { useState, useEffect } from 'react';
import { generateAttackPattern } from './lib/dreamer';
import { analyzeBehavior } from './lib/detector';
import { mockSystemStats, mockAlerts as initialAlerts } from './lib/mockData';
import { OverviewCards } from './components/OverviewCards';
import { BehaviorChart } from './components/BehaviorChart';
import { DreamerControls } from './components/DreamerControls';
import { DetectionTable } from './components/DetectionTable';
import { AlertPanel } from './components/AlertPanel';
import { ShieldCheck } from 'lucide-react';

function App() {
  // State
  const [data, setData] = useState([]);
  const [stats, setStats] = useState(mockSystemStats);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [detectionResults, setDetectionResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initial Load
  useEffect(() => {
    handleGenerate({ sophistication: 50, stealth: 50, intensity: 50 });
  }, []);

  const handleGenerate = (params) => {
    setIsGenerating(true);

    // Simulate API delay for "Dreamer" generation
    setTimeout(() => {
      const newData = generateAttackPattern(params.sophistication, params.stealth, params.intensity);
      setData(newData);

      // Run Detector
      const result = analyzeBehavior(newData, params.sophistication, params.stealth);
      const newResult = {
        type: 'AI-Generated Attack',
        risk: result.riskScore,
        confidence: result.confidence,
        status: result.status
      };

      setDetectionResults(prev => [newResult, ...prev].slice(0, 10)); // Keep last 10

      // Update Stats randomly
      setStats(prev => ({
        ...prev,
        aiGeneratedScenarios: prev.aiGeneratedScenarios + 1,
        avgConfidence: Math.floor((prev.avgConfidence + result.confidence) / 2)
      }));

      // Trigger Alert if high risk
      if (result.riskScore > 80 && result.status !== 'Detected') {
        const newAlert = {
          id: Date.now(),
          type: 'critical',
          message: `Stealth Attack Bypass Detected (Risk: ${result.riskScore})`,
          time: 'Just now'
        };
        setAlerts(prev => [newAlert, ...prev]);
      }

      setIsGenerating(false);
    }, 800);
  };

  return (
    <div className="h-screen w-screen bg-transparent text-cyan-50 font-mono selection:bg-cyan-500/30 overflow-hidden relative flex flex-col p-4">
      {/* Vignette Overlay */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] z-0"></div>

      <div className="flex-1 flex flex-col min-h-0 space-y-4 relative z-10 max-w-[1920px] mx-auto w-full">

        {/* Header - Fixed Height */}
        <header className="flex-none flex justify-between items-end border-b border-cyan-900/50 pb-2 bg-slate-950/50 backdrop-blur-sm tech-border p-4">
          <div>
            <div className="text-[10px] text-cyan-600 tracking-[0.2em] mb-1">SYSTEM_ID: HX_CDRS_V1.0</div>
            <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 flex items-center gap-3 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
              <ShieldCheck className="h-8 w-8 text-cyan-400" />
              HEXACODERS
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="h-[1px] w-12 bg-cyan-500/50"></span>
              <span className="text-xs font-bold text-cyan-500 uppercase tracking-widest">Gen-AI Defense Grid</span>
            </div>
          </div>

          <div className="flex gap-8 items-center">
            <div className="text-right hidden md:block">
              <div className="text-[10px] text-cyan-700 font-mono mb-1 tracking-widest">NETWORK_STATUS</div>
              <div className="flex items-center gap-2 justify-end">
                <span className="w-1.5 h-1.5 bg-cyan-500"></span>
                <span className="w-1.5 h-1.5 bg-cyan-500"></span>
                <span className="w-1.5 h-1.5 bg-cyan-500 animate-pulse"></span>
                <span className="w-1.5 h-1.5 bg-cyan-900"></span>
              </div>
            </div>

            <div className="text-right border-l border-cyan-900/50 pl-6">
              <div className="text-[10px] text-cyan-600 font-mono mb-1 tracking-widest">OPERATIONAL_MODE</div>
              <div className="flex items-center gap-2 justify-end px-3 py-1 bg-cyan-950/50 border border-cyan-500/30">
                <span className="w-2 h-2 bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
                <span className="font-bold text-emerald-400 text-xs tracking-widest">ACTIVE</span>
              </div>
            </div>
          </div>
        </header>

        {/* Top Cards - Fixed Height (Compact) */}
        <div className="flex-none">
          <OverviewCards stats={stats} />
        </div>

        {/* Main Grid - Flexible Dynamic Height */}
        {/* We use flex-grow to fill space. Middle takes more space (flex-[3]), bottom takes less (flex-[2]) */}

        {/* Middle Section: Controls + Chart */}
        <div className="flex-[3] min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column: Dreamer Controls (1/3) */}
          <div className="lg:col-span-1 h-full min-h-0">
            <DreamerControls onGenerate={handleGenerate} isGenerating={isGenerating} />
          </div>

          {/* Middle Column: Chart (2/3) */}
          <div className="lg:col-span-2 h-full min-h-0">
            <BehaviorChart data={data} />
          </div>
        </div>

        {/* Bottom Panel: Intel + Alerts */}
        <div className="flex-[2] min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 pb-2">
          <DetectionTable results={detectionResults} />
          <AlertPanel alerts={alerts} />
        </div>

      </div>
    </div>
  );
}

export default App;
