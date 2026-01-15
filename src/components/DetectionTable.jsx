import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export function DetectionTable({ results }) {
    // If no results yet, show empty state or previous logs
    const displayData = results || [];

    return (
        <div className="tech-border holo-overlay p-5 h-full flex flex-col min-h-0">
            <h3 className="flex-none font-bold text-lg mb-3 text-white flex items-center gap-2 tracking-wider">
                <CheckCircle className="h-5 w-5 text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.6)]" />
                DETECTION_LOG
            </h3>

            <div className="flex-1 overflow-auto min-h-0 custom-scrollbar pr-1">
                <table className="w-full text-sm text-left border-collapse font-mono relative">
                    <thead className="text-[10px] text-cyan-500 uppercase bg-cyan-950/90 border-b border-cyan-800 sticky top-0 z-10 backdrop-blur-sm">
                        <tr>
                            <th className="px-4 py-3 tracking-widest">THREAT_TYPE</th>
                            <th className="px-4 py-3 tracking-widest">RISK_LEVEL</th>
                            <th className="px-4 py-3 tracking-widest">CONFIDENCE</th>
                            <th className="px-4 py-3 tracking-widest">STATUS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-cyan-900/20">
                        {displayData.map((row, i) => (
                            <tr key={i} className="hover:bg-cyan-500/5 transition-colors group">
                                <td className="px-4 py-2 font-medium text-cyan-100 group-hover:text-white transition-colors">{row.type}</td>
                                <td className="px-4 py-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-1.5 bg-slate-800">
                                            <div
                                                className={cn("h-full shadow-[0_0_8px_currentColor]", row.risk > 70 ? "bg-red-500 text-red-500" : row.risk > 40 ? "bg-yellow-500 text-yellow-500" : "bg-emerald-500 text-emerald-500")}
                                                style={{ width: `${row.risk}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] text-cyan-500">{row.risk}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-2 text-cyan-300 drop-shadow-[0_0_5px_rgba(103,232,249,0.3)]">{row.confidence}%</td>
                                <td className="px-4 py-2">
                                    <StatusBadge status={row.status} />
                                </td>
                            </tr>
                        ))}
                        {displayData.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-cyan-700 italic tracking-widest">
                                    // NO_DATA_STREAM
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function StatusBadge({ status }) {
    if (status === 'Detected') return <span className="text-[10px] font-bold text-emerald-400 tracking-widest drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]">[ DETECTED ]</span>;
    if (status === 'Delayed') return <span className="text-[10px] font-bold text-yellow-400 tracking-widest drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">[ DELAYED ]</span>;
    if (status === 'Missed') return <span className="text-[10px] font-bold text-red-500 tracking-widest drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]">[ FAILURE ]</span>;
    return null;
}
