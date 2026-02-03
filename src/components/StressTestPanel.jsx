import { useState, useEffect } from 'react';
import { Play, Pause, Square, Zap, Activity, Clock, Database } from 'lucide-react';

export function StressTestPanel({ stressTest, onConfigChange }) {
    const [metrics, setMetrics] = useState(null);
    const [speed, setSpeed] = useState('medium');
    const [batchSize, setBatchSize] = useState(1);

    // Update metrics every second
    useEffect(() => {
        const interval = setInterval(() => {
            if (stressTest) {
                setMetrics(stressTest.getMetrics());
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [stressTest]);

    const handleSpeedChange = (newSpeed) => {
        setSpeed(newSpeed);
        if (onConfigChange) {
            onConfigChange({ speed: newSpeed });
        }
    };


    const [randomize, setRandomize] = useState(true);
    const [params, setParams] = useState({ sophistication: 50, stealth: 50, intensity: 50 });

    const handleParamChange = (key, value) => {
        const newParams = { ...params, [key]: parseInt(value) };
        setParams(newParams);
        if (onConfigChange) {
            onConfigChange(newParams);
        }
    };

    const handleBatchSizeChange = (newSize) => {
        setBatchSize(newSize);
        if (onConfigChange) {
            onConfigChange({ batchSize: newSize });
        }
    };

    const isRunning = metrics?.isRunning || false;
    const isPaused = metrics?.isPaused || false;

    return (
        <div className="hover-center-wrapper">
            <div className="tech-border holo-overlay p-2 h-full flex flex-col relative overflow-hidden hover-center-content">
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none"></div>

                <div className="flex-none flex items-center gap-2 mb-1 text-purple-400 border-b border-purple-900/30 pb-1">
                    <Zap className="h-4 w-4" />
                    <h3 className="font-bold text-sm tracking-[0.2em] drop-shadow-[0_0_5px_rgba(168,85,247,0.5)]">STRESS_TEST</h3>
                </div>

                <div className="flex-1 flex flex-col space-y-2 relative z-20 min-h-0 overflow-y-auto custom-scrollbar pr-1 text-[10px]">
                    {/* Controls */}
                    <div className="space-y-2">
                        {/* Speed Control */}
                        <div>
                            <label className="text-[9px] font-bold text-purple-100 tracking-wider mb-1 block">SPEED_PRESET</label>
                            <div className="grid grid-cols-4 gap-1">
                                {['slow', 'medium', 'fast', 'extreme'].map(s => (
                                    <button
                                        key={s}
                                        onClick={() => handleSpeedChange(s)}
                                        disabled={isRunning && !isPaused}
                                        className={`px-1 py-1 text-[9px] font-bold tracking-widest uppercase transition-all ${speed === s
                                            ? 'bg-purple-500 text-white border border-purple-300'
                                            : 'bg-purple-950/50 text-purple-400 border border-purple-800/50 hover:bg-purple-900/50'
                                            } ${isRunning && !isPaused ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                            <p className="text-[9px] text-purple-600 mt-0.5 font-mono">
                                {speed === 'slow' && '0.5 det/sec'}
                                {speed === 'medium' && '1 det/sec'}
                                {speed === 'fast' && '2 det/sec'}
                                {speed === 'extreme' && '10+ det/sec'}
                            </p>
                        </div>

                        {/* Batch Size */}
                        <div>
                            <label className="text-[9px] font-bold text-purple-100 tracking-wider mb-1 block">BATCH_SIZE</label>
                            <div className="flex items-center gap-2 h-4">
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={batchSize}
                                    onChange={(e) => handleBatchSizeChange(parseInt(e.target.value))}
                                    disabled={isRunning && !isPaused}
                                    className="flex-1 h-3 bg-slate-800 appearance-none cursor-pointer disabled:opacity-50" // Thinner track?
                                    style={{
                                        height: '2px', // Force thin
                                        background: `linear-gradient(to right, rgb(168,85,247) 0%, rgb(168,85,247) ${batchSize * 10}%, rgb(30,41,59) ${batchSize * 10}%, rgb(30,41,59) 100%)`
                                    }}
                                />
                                <span className="text-sm font-mono text-purple-400 font-black w-6">{batchSize}</span>
                            </div>
                        </div>
                    </div>

                    {/* Randomization Toggle */}
                    <div className="flex items-center justify-between bg-purple-950/30 p-1.5 rounded border border-purple-800/30">
                        <label className="text-[9px] font-bold text-purple-100 tracking-wider">RANDOMIZE_PARAMS</label>
                        <button
                            onClick={() => {
                                const newVal = !randomize;
                                setRandomize(newVal);
                                if (onConfigChange) onConfigChange({ randomizeParams: newVal });
                            }}
                            disabled={isRunning && !isPaused}
                            className={`w-8 h-4 rounded-full relative transition-colors ${randomize ? 'bg-purple-500' : 'bg-slate-700'}`}
                        >
                            <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${randomize ? 'left-4' : 'left-0.5'}`} />
                        </button>
                    </div>

                    {/* Manual Parameter Sliders (Only if Randomize is OFF) */}
                    {!randomize && (
                        <div className="space-y-1 p-2 bg-purple-950/20 border border-purple-800/20 rounded animate-in fade-in slide-in-from-top-2">
                            <PanelSlider
                                label="SOPHISTICATION"
                                value={params.sophistication}
                                onChange={(v) => handleParamChange('sophistication', v)}
                                disabled={isRunning && !isPaused}
                            />
                            <PanelSlider
                                label="STEALTH"
                                value={params.stealth}
                                onChange={(v) => handleParamChange('stealth', v)}
                                disabled={isRunning && !isPaused}
                            />
                            <PanelSlider
                                label="INTENSITY"
                                value={params.intensity}
                                onChange={(v) => handleParamChange('intensity', v)}
                                disabled={isRunning && !isPaused}
                            />
                        </div>
                    )}

                    {/* Metrics Display */}
                    {metrics && isRunning && (
                        <div className="bg-slate-950/80 border border-purple-800/30 p-1.5 space-y-1">
                            <div className="text-[8px] text-purple-500 font-bold tracking-widest mb-1">LIVE_METRICS</div>
                            <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                                <div>
                                    <div className="text-[8px] text-slate-500 mb-0">GENERATED</div>
                                    <div className="text-purple-300 font-bold">{metrics.totalGenerated}</div>
                                </div>
                                <div>
                                    <div className="text-[8px] text-slate-500 mb-0">DET/SEC</div>
                                    <div className="text-purple-300 font-bold">{metrics.detectionsPerSecond}</div>
                                </div>
                                <div>
                                    <div className="text-[8px] text-slate-500 mb-0">AVG_TIME</div>
                                    <div className="text-purple-300 font-bold">{metrics.avgProcessingTime}ms</div>
                                </div>
                                <div>
                                    <div className="text-[8px] text-slate-500 mb-0">ELAPSED</div>
                                    <div className="text-purple-300 font-bold">{metrics.elapsedSeconds}s</div>
                                </div>
                            </div>
                            {metrics.errors > 0 && (
                                <div className="text-[9px] text-red-400 mt-1">
                                    ⚠ ERRORS: {metrics.errors}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex-none space-y-1 mt-auto pt-1">
                        {!isRunning ? (
                            <button
                                onClick={() => stressTest?.start()}
                                className="w-full bg-purple-950/80 hover:bg-purple-900 text-purple-300 border border-purple-500/50 hover:border-purple-400 font-bold py-1.5 px-3 flex items-center justify-center gap-2 transition-all shadow-[0_0_10px_rgba(168,85,247,0.1)] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent,rgba(168,85,247,0.1),transparent)] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500"></div>
                                <Play className="h-4 w-4" />
                                <span className="tracking-widest text-[10px]">START_TEST</span>
                            </button>
                        ) : (
                            <div className="flex gap-1">
                                <button
                                    onClick={() => isPaused ? stressTest?.resume() : stressTest?.pause()}
                                    className="flex-1 bg-yellow-950/80 hover:bg-yellow-900 text-yellow-300 border border-yellow-500/50 font-bold py-1.5 px-2 flex items-center justify-center gap-1 transition-all"
                                >
                                    {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                                    <span className="tracking-widest text-[9px]">{isPaused ? 'RESUME' : 'PAUSE'}</span>
                                </button>
                                <button
                                    onClick={() => stressTest?.stop()}
                                    className="flex-1 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-500/50 font-bold py-1.5 px-2 flex items-center justify-center gap-1 transition-all"
                                >
                                    <Square className="h-3 w-3" />
                                    <span className="tracking-widest text-[9px]">STOP</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function PanelSlider({ label, value, onChange, disabled }) {
    return (
        <div>
            <div className="flex justify-between mb-1">
                <label className="text-[10px] font-bold text-purple-300 tracking-wider">{label}</label>
                <span className="text-[10px] font-mono text-purple-100">{value}%</span>
            </div>
            <div className="relative h-4 flex items-center">
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={disabled}
                    className="w-full h-1 bg-slate-800 appearance-none cursor-pointer disabled:opacity-50 z-20"
                    style={{
                        background: `linear-gradient(to right, rgb(168,85,247) 0%, rgb(168,85,247) ${value}%, rgb(30,41,59) ${value}%, rgb(30,41,59) 100%)`
                    }}
                />
            </div>
        </div>
    );
}
