import { Bell, AlertOctagon } from 'lucide-react';

export function AlertPanel({ alerts }) {
    return (
        <div className="tech-border holo-overlay p-5 h-full flex flex-col min-h-0">
            <h3 className="flex-none font-bold text-lg mb-3 text-white flex items-center gap-2 tracking-wider">
                <Bell className="h-5 w-5 text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.6)]" />
                SYSTEM_ALERTS
            </h3>

            <div className="flex-1 overflow-auto min-h-0 space-y-3 pr-2 custom-scrollbar">
                {alerts.map((alert) => (
                    <div key={alert.id} className="p-3 border-l-2 border-l-red-500 bg-red-950/10 border border-red-900/30 flex gap-3 items-start hover:bg-red-900/20 transition-colors group">
                        <AlertOctagon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5 group-hover:text-red-400" />
                        <div className="w-full">
                            <h4 className="text-xs font-bold text-red-100 uppercase tracking-wide group-hover:text-white">{alert.message}</h4>
                            <div className="flex justify-between items-center mt-2 w-full gap-4 border-t border-red-900/30 pt-1">
                                <span className="text-[10px] text-red-500 uppercase font-bold tracking-widest">{alert.type}</span>
                                <span className="text-[10px] text-red-400 font-mono tracking-tighter">{alert.time}</span>
                            </div>
                            {alert.type === 'critical' && (
                                <button className="mt-2 text-[10px] bg-red-600 hover:bg-red-500 text-white px-3 py-1 uppercase font-bold w-full text-center hover:shadow-[0_0_10px_rgba(220,38,38,0.5)] transition-all">
                                    &gt;&gt; ESCALATE_PROTOCOL
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
