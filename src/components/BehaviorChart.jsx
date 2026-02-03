import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area } from 'recharts';


export function BehaviorChart({ data }) {
    return (
        <div className="hover-center-wrapper">
            <div className="tech-border holo-overlay p-5 h-full flex flex-col relative hover-center-content">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

                <div className="flex-none flex justify-between items-center mb-4 relative z-10">
                    <h3 className="font-bold text-lg text-white flex items-center gap-3 tracking-wider">
                        <span className="w-2 h-2 bg-cyan-500 animate-pulse shadow-[0_0_10px_rgba(6,182,212,1)]"></span>
                        BEHAVIOR_SIMULATION // REAL_TIME
                    </h3>
                    <div className="flex gap-6 text-xs font-mono">
                        <div className="flex items-center gap-2">
                            <span className="w-4 h-0.5 bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.8)]"></span>
                            <span className="text-cyan-200 opacity-70">BASELINE</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-4 h-0.5 bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]"></span>
                            <span className="text-red-400 font-bold drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]">AI_ATTACK</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 min-h-0 w-full relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorDreamer" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorBaseline" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis
                                dataKey="time"
                                stroke="#64748b"
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#64748b"
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                                label={{ value: 'Activity Volume', angle: -90, position: 'insideLeft', fill: '#64748b' }}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                itemStyle={{ color: '#f8fafc' }}
                            />

                            <Area
                                type="monotone"
                                dataKey="historicalPosts"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorBaseline)"
                                name="Historical Baseline"
                                isAnimationActive={false}
                            />

                            <Area
                                type="monotone"
                                dataKey="posts"
                                stroke="#ef4444"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorDreamer)"
                                name="Dreamer Attack Pattern"
                                dot={{ r: 4, fill: "#ef4444", strokeWidth: 0 }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                                animationDuration={1500}
                                animationEasing="ease-out"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
