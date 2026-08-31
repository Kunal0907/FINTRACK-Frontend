import {
    Bar,
    BarChart as RechartsBarChart,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const chartColors = ["#635bff", "#18b981", "#f59e0b", "#ef6b7b", "#38bdf8", "#a78bfa"];

const formatMoney = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 0,
    })}`;

const tooltipStyle = {
    border: "1px solid var(--border)",
    borderRadius: 12,
    background: "var(--surface)",
    color: "var(--text)",
    boxShadow: "0 12px 30px rgba(0,0,0,.12)",
};

function EmptyChart({ message = "No data available yet." }) {
    return <div className="chart-empty-state">{message}</div>;
}

function DonutChart({ data = [], centerLabel = "Total", centerValue = "" }) {
    const normalized = data
        .map((item) => ({ ...item, value: Number(item.value || 0) }))
        .filter((item) => item.value > 0);

    const total = normalized.reduce((sum, item) => sum + item.value, 0);

    if (!normalized.length || total <= 0) return <EmptyChart />;

    return (
        <div className="recharts-donut-wrap">
            <div className="recharts-donut">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={normalized}
                            dataKey="value"
                            nameKey="label"
                            innerRadius="66%"
                            outerRadius="92%"
                            paddingAngle={3}
                            stroke="none"
                            animationDuration={650}
                        >
                            {normalized.map((item, index) => (
                                <Cell key={`${item.label}-${index}`} fill={chartColors[index % chartColors.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value, name) => [formatMoney(value), name]}
                            contentStyle={tooltipStyle}
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="recharts-donut-center">
                    <span>{centerLabel}</span>
                    <strong>{centerValue}</strong>
                </div>
            </div>

            <div className="chart-legend">
                {normalized.map((item, index) => (
                    <div className="legend-item" key={`${item.label}-${index}`}>
                        <span className="legend-dot" style={{ background: chartColors[index % chartColors.length] }} />
                        <span className="legend-name">{item.label}</span>
                        <strong>{Math.round((item.value / total) * 100)}%</strong>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BarChart({ data = [], valueKey = "value", labelKey = "label", prefix = "₹" }) {
    const normalized = data
        .map((item) => ({ ...item, [valueKey]: Number(item[valueKey] || 0) }))
        .filter((item) => item[valueKey] >= 0);

    if (!normalized.length) return <EmptyChart message="No spending data available for this period." />;

    return (
        <div className="recharts-bar-wrap">
            <ResponsiveContainer width="100%" height={Math.max(260, normalized.length * 52)}>
                <RechartsBarChart data={normalized} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 4 }}>
                    <XAxis type="number" hide />
                    <YAxis
                        type="category"
                        dataKey={labelKey}
                        width={92}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--text-soft)", fontSize: 11 }}
                    />
                    <Tooltip
                        cursor={{ fill: "var(--surface-muted)" }}
                        formatter={(value) => [`${prefix}${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, "Spent"]}
                        contentStyle={tooltipStyle}
                    />
                    <Bar dataKey={valueKey} radius={[0, 8, 8, 0]} barSize={18} animationDuration={650}>
                        {normalized.map((item, index) => (
                            <Cell key={`${item[labelKey]}-${index}`} fill={chartColors[index % chartColors.length]} />
                        ))}
                    </Bar>
                </RechartsBarChart>
            </ResponsiveContainer>
        </div>
    );
}

function TrendChart({ data = [], valueKey = "value", labelKey = "label", prefix = "₹" }) {
    const normalized = data.map((item) => ({
        ...item,
        [valueKey]: Number(item[valueKey] || 0),
    }));

    if (!normalized.length) return <EmptyChart message="Add expenses to see your spending trend." />;

    return (
        <div className="recharts-trend-wrap">
            <ResponsiveContainer width="100%" height={260}>
                <LineChart data={normalized} margin={{ top: 12, right: 10, left: 0, bottom: 4 }}>
                    <XAxis dataKey={labelKey} tickLine={false} axisLine={false} tick={{ fill: "var(--text-soft)", fontSize: 10 }} />
                    <YAxis tickLine={false} axisLine={false} width={52} tick={{ fill: "var(--text-soft)", fontSize: 10 }} tickFormatter={(value) => `${prefix}${value}`} />
                    <Tooltip
                        formatter={(value) => [`${prefix}${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, "Spent"]}
                        contentStyle={tooltipStyle}
                    />
                    <Line type="monotone" dataKey={valueKey} stroke="#635bff" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} animationDuration={700} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

function ProgressRing({ percentage = 0, label = "Progress" }) {
    const safe = Math.max(0, Math.min(100, Number(percentage) || 0));
    return (
        <div className="progress-ring-wrap">
            <div className="progress-ring" style={{ background: `conic-gradient(var(--accent) ${safe}%, var(--surface-muted) ${safe}% 100%)` }}>
                <div className="progress-ring-hole">
                    <strong>{Math.round(safe)}%</strong>
                    <span>{label}</span>
                </div>
            </div>
        </div>
    );
}

export { DonutChart, BarChart, TrendChart, ProgressRing };
