import { useState } from 'react';
import { Sliders, Zap, BrainCircuit } from 'lucide-react';

export function DreamerControls({ onGenerate, isGenerating }) {
    const [params, setParams] = useState({
        sophistication: 50,
        stealth: 50,
        intensity: 50
    });

    const handleChange = (key, value) => {
        setParams(prev => ({ ...prev, [key]: parseInt(value) }));
    };

    const handleGenerate = () => {
        onGenerate(params);
    };

    return (
        <div className="hover-center-wrapper">
            <div className="tech-border holo-overlay p-2 h-full flex flex-col relative overflow-hidden hover-center-content">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none"></div>

                <div className="flex-none flex items-center gap-2 mb-1 text-cyan-400 border-b border-cyan-900/30 pb-1">
                    <Sliders className="h-4 w-4" />
                    <h3 className="font-bold text-sm tracking-[0.2em] drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">DREAMER_CTRL</h3>
                </div>

                <div className="flex-1 flex flex-col justify-center relative z-20 min-h-0 py-1 overflow-hidden">
                    <div className="space-y-2">
                        <ControlSlider
                            label="ATTACK_SOPHISTICATION"
                            value={params.sophistication}
                            onChange={(v) => handleChange('sophistication', v)}
                            desc="CODE: ROBOTIC // HUMAN"
                        />
                        <ControlSlider
                            label="STEALTH_LEVEL"
                            value={params.stealth}
                            onChange={(v) => handleChange('stealth', v)}
                            desc="SIGNAL: NOISY // BLENDED"
                        />
                        <ControlSlider
                            label="COORD_INTENSITY"
                            value={params.intensity}
                            onChange={(v) => handleChange('intensity', v)}
                            desc="UNIT: INDEPENDENT // SWARM"
                        />
                    </div>
                </div>

                <div className="flex-none mt-auto pt-1">
                    <button
                        onClick={onGenerate}
                        disabled={isGenerating}
                        className="w-full bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/50 hover:border-cyan-400 font-bold py-1.5 px-3 flex items-center justify-center gap-2 transition-all shadow-[0_0_10px_rgba(6,182,212,0.1)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent,rgba(6,182,212,0.1),transparent)] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500"></div>
                        <BrainCircuit className={`h-4 w-4 ${isGenerating ? 'animate-pulse' : ''}`} />
                        <span className="tracking-widest text-[10px]">{isGenerating ? 'GENERATING...' : 'INITIATE_ATTACK'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

function ControlSlider({ label, value, onChange, desc }) {
    return (
        <div>
            <div className="flex justify-between mb-3 items-end">
                <label className="text-xs font-bold text-cyan-100 tracking-wider">{label}</label>
                <span className="text-lg font-mono text-cyan-400 font-black">{value}<span className="text-xs text-cyan-700 ml-1">%</span></span>
            </div>
            <div className="relative h-6 flex items-center">
                {/* Track */}
                <div className="absolute w-full h-1 bg-slate-800"></div>
                {/* Fill */}
                <div className="absolute h-1 bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]" style={{ width: `${value}%` }}></div>

                <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full h-full opacity-0 cursor-pointer absolute z-20"
                />

                {/* Thumb Graphic */}
                <div
                    className="absolute h-4 w-2 bg-cyan-200 border border-white pointer-events-none z-10 transition-all shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                    style={{ left: `calc(${value}% - 4px)` }}
                ></div>
            </div>
            <p className="text-[10px] text-cyan-600 mt-1 font-mono uppercase tracking-tight">{desc}</p>
        </div>
    )
}
