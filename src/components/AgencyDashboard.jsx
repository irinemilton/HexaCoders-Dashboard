import { useState, useEffect } from 'react';
import { useAgencyDispatch, useForensics } from '../lib/agencyHooks';
import { ShieldAlert, FileText, CheckCircle, XCircle, Clock, Globe, Database } from 'lucide-react';

export function AgencyDashboard({ onBack }) {
    const { getReports, updateReportStatus } = useAgencyDispatch();
    const { downloadForensicReport } = useForensics();
    const [reports, setReports] = useState([]);

    useEffect(() => {
        setReports(getReports());
        // Simple polling for "live" feel
        const interval = setInterval(() => {
            setReports(getReports());
        }, 2000);
        return () => clearInterval(interval);
    }, [getReports]);

    const handleStatusUpdate = (id, status) => {
        const updated = updateReportStatus(id, status);
        setReports(updated);
    };

    return (
        <div className="h-full flex flex-col space-y-4 p-4 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center bg-slate-900/80 p-4 border-b border-cyan-800">
                <div>
                    <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-600 flex items-center gap-3">
                        <Globe className="h-8 w-8 text-amber-500" />
                        CENTRAL AGENCY COMMAND
                    </h2>
                    <div className="text-xs text-amber-500/60 font-mono tracking-[0.2em] mt-1">
                        GLOBAL_COORDINATION_LAYER
                    </div>
                </div>
                <button
                    onClick={onBack}
                    className="px-4 py-2 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/20 text-xs font-bold tracking-widest"
                >
                    RETURN TO GRID
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-900/50 p-4 border-l-2 border-amber-500">
                    <div className="text-xs text-slate-400 mb-1">PENDING REVIEW</div>
                    <div className="text-3xl font-mono text-amber-400">
                        {reports.filter(r => r.status === 'PENDING_REVIEW').length}
                    </div>
                </div>
                <div className="bg-slate-900/50 p-4 border-l-2 border-red-500">
                    <div className="text-xs text-slate-400 mb-1">SUSPENDED</div>
                    <div className="text-3xl font-mono text-red-400">
                        {reports.filter(r => r.status === 'SUSPENDED').length}
                    </div>
                </div>
                <div className="bg-slate-900/50 p-4 border-l-2 border-emerald-500">
                    <div className="text-xs text-slate-400 mb-1">ACTIVE NODES</div>
                    <div className="text-3xl font-mono text-emerald-400">
                        {Math.max(1, new Set(reports.map(r => r.source)).size)}
                    </div>
                </div>
            </div>

            {/* Incidents Table */}
            <div className="flex-1 bg-slate-900/80 border border-slate-700 overflow-hidden flex flex-col">
                <div className="p-3 bg-slate-950 border-b border-slate-800 font-mono text-xs text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    Incoming Incident Stream
                </div>
                <div className="flex-1 overflow-auto p-2">
                    <table className="w-full text-left text-sm font-mono text-slate-300">
                        <thead className="bg-slate-950/50 text-slate-500 text-xs uppercase sticky top-0">
                            <tr>
                                <th className="p-3">Incident ID</th>
                                <th className="p-3">Source Node</th>
                                <th className="p-3">Risk Level</th>
                                <th className="p-3">Anomaly Type</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {reports.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-600 italic">
                                        NO REPORTED INCIDENTS
                                    </td>
                                </tr>
                            ) : (
                                reports.map(report => (
                                    <tr key={report.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="p-3 font-bold text-amber-500/80">{report.id}</td>
                                        <td className="p-3">{report.source}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${report.target.riskScore > 80 ? 'bg-red-900/50 text-red-500' : 'bg-yellow-900/50 text-yellow-500'
                                                }`}>
                                                RISK: {report.target.riskScore}%
                                            </span>
                                        </td>
                                        <td className="p-3 text-xs text-slate-400 max-w-[200px] truncate" title={report.reasoning}>
                                            {report.reasoning}
                                        </td>
                                        <td className="p-3">
                                            <StatusPill status={report.status} />
                                        </td>
                                        <td className="p-3 text-right space-x-2">
                                            {report.status === 'PENDING_REVIEW' && (
                                                <>
                                                    <button
                                                        onClick={() => handleStatusUpdate(report.id, 'SUSPENDED')}
                                                        className="p-1 hover:bg-red-900/30 text-red-400 transition-colors border border-transparent hover:border-red-800 rounded"
                                                        title="Suspend Platform Account"
                                                    >
                                                        <ShieldAlert className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(report.id, 'REJECTED')}
                                                        className="p-1 hover:bg-emerald-900/30 text-emerald-400 transition-colors border border-transparent hover:border-emerald-800 rounded"
                                                        title="Reject / False Positive"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                onClick={() => downloadForensicReport(report)}
                                                className="p-1 hover:bg-cyan-900/30 text-cyan-400 transition-colors border border-transparent hover:border-cyan-800 rounded"
                                                title="Download Forensics Report"
                                            >
                                                <FileText className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatusPill({ status }) {
    if (status === 'PENDING_REVIEW') return <span className="flex items-center gap-1 text-[10px] text-yellow-500"><Clock className="w-3 h-3" /> PENDING</span>;
    if (status === 'SUSPENDED') return <span className="flex items-center gap-1 text-[10px] text-red-500 font-bold"><XCircle className="w-3 h-3" /> SUSPENDED</span>;
    if (status === 'REJECTED') return <span className="flex items-center gap-1 text-[10px] text-emerald-500"><CheckCircle className="w-3 h-3" /> CLEARED</span>;
    return null;
}
