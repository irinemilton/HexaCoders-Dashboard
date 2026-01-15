import { Activity, ShieldAlert, Cpu, BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';

export function OverviewCards({ stats }) {
    const cards = [
        { label: 'Accounts Analyzed', value: stats.totalAccounts.toLocaleString(), icon: Activity, color: 'text-blue-500' },
        { label: 'High-Risk Detected', value: stats.highRiskDetected, icon: ShieldAlert, color: 'text-red-500' },
        { label: 'AI Scenarios', value: stats.aiGeneratedScenarios, icon: BrainCircuit, color: 'text-purple-500' },
        { label: 'Avg Confidence', value: stats.avgConfidence + '%', icon: Cpu, color: stats.avgConfidence > 80 ? 'text-green-500' : 'text-yellow-500' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {cards.map((card, idx) => (
                <div key={idx} className="tech-border holo-overlay p-4 relative group transition-all duration-300 hover:translate-y-[-2px]">
                    {/* Decorative Corner Notch (pseudo-element in CSS) */}

                    <div className="flex items-start justify-between">
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-cyan-600 mb-1 group-hover:text-cyan-400 transition-colors">
                                {card.label}
                            </div>
                            <h2 className="text-3xl font-black text-white mt-1 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)] font-mono">
                                {card.value}
                            </h2>
                        </div>
                        <div className={cn("p-2 bg-slate-900 border border-slate-700", card.color.replace('text-', 'bg-').replace('500', '500/10'))}>
                            <card.icon className={cn("h-6 w-6", card.color, "drop-shadow-[0_0_8px_currentColor]")} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
