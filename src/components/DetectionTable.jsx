
import { AlertTriangle, CheckCircle, Clock, Send } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAgencyDispatch } from '../lib/agencyHooks';

export function DetectionTable({ results, onReport }) {
    // If no results yet, show empty state or previous logs
    const displayData = results || [];
    const { dispatchToAgency } = useAgencyDispatch();

    const handleReport = (row) => {
        dispatchToAgency(row);
        if (onReport) onReport(row);
    };

    return (
        <div className="hover-center-wrapper">
            <div className="tech-border holo-overlay p-2 h-full flex flex-col min-h-0 hover-center-content">
                <h3 className="flex-none font-bold text-xs mb-1 text-white flex items-center gap-2 tracking-wider">
                    <CheckCircle className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.6)]" />
                    DETECTION_LOG
                </h3>

                <div className="flex-1 overflow-auto min-h-0 custom-scrollbar pr-1">
                    <table className="w-full text-[10px] text-left border-collapse font-mono relative">
                        <thead className="text-[9px] text-cyan-500 uppercase bg-cyan-950/90 border-b border-cyan-800 sticky top-0 z-10 backdrop-blur-sm">
                            <tr>
                                <th className="px-2 py-1 tracking-widest">THREAT_TYPE</th>
                                <th className="px-2 py-1 tracking-widest">RISK_LEVEL</th>
                                <th className="px-2 py-1 tracking-widest">WHY?</th>
                                <th className="px-2 py-1 tracking-widest">CONFIDENCE</th>

                                <th className="px-2 py-1 tracking-widest">STATUS</th>
                                <th className="px-2 py-1 tracking-widest text-right">ACTION</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-cyan-900/20">
                            {displayData.map((row, i) => (
                                <tr key={i} className="hover:bg-cyan-500/5 transition-colors group">
                                    <td className="px-2 py-1 font-medium text-cyan-100 group-hover:text-white transition-colors truncate max-w-[80px]" title={row.type}>{row.type}</td>
                                    <td className="px-2 py-1">
                                        <div className="flex items-center gap-1">
                                            <div className="w-10 h-1 bg-slate-800">
                                                <div
                                                    className={cn("h-full shadow-[0_0_8px_currentColor]", row.risk > 70 ? "bg-red-500 text-red-500" : row.risk > 40 ? "bg-yellow-500 text-yellow-500" : "bg-emerald-500 text-emerald-500")}
                                                    style={{ width: `${row.risk}%` }}
                                                />
                                            </div>
                                            <span className="text-[9px] text-cyan-500">{row.risk}</span>
                                        </div>
                                    </td>
                                    <td className="px-2 py-1">
                                        <span className="text-[9px] text-cyan-400 font-mono tracking-tight truncate max-w-[100px] block" title={row.reasoning}>{row.reasoning || "N/A"}</span>
                                    </td>
                                    <td className="px-2 py-1 text-cyan-300 drop-shadow-[0_0_5px_rgba(103,232,249,0.3)]">{row.confidence}%</td>
                                    <td className="px-2 py-1">
                                        <StatusBadge status={row.status} />
                                    </td>
                                    <td className="px-2 py-1 text-right">
                                        {row.risk > 50 && (
                                            <button
                                                onClick={() => handleReport(row)}
                                                className="p-1 hover:bg-cyan-500/20 rounded active:scale-95 transition-all text-cyan-400/70 hover:text-cyan-200 border border-transparent hover:border-cyan-500/30"
                                                title="Escalate to Central Agency"
                                            >
                                                <Send className="w-2.5 h-2.5" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {displayData.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-cyan-700 italic tracking-widest">
                                    // NO_DATA_STREAM
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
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
