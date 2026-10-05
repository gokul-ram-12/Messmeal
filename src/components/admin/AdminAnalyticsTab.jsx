import React from 'react';
import { BarChart3, TrendingUp, TrendingDown, Users, Star, Activity, PieChart as PieChartIcon } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
export const AdminAnalyticsTab = (props) => {
    const { analyticsTimeRange, setAnalyticsTimeRange, kpis, ratingsTrendData, mealTypeDistribution, topRatedItems } = props;
    return (
                    <div className="space-y-6 max-w-7xl">

                        {/* Header + Day Toggle */}
                        <div className="flex items-center
                  justify-between flex-wrap gap-4">
                            <div>
                                <h2 className="text-2xl
                          font-heading font-black
                          text-on-surface
                          tracking-tight flex
                          items-center gap-3">
                                    <BarChart3 size={28}
                                        className="text-primary"
                                    />
                                    Analytics
                                </h2>
                                <p className="text-xs font-bold
                          text-zinc-400 uppercase
                          tracking-widest mt-1">
                                    Data insights and trends
                                </p>
                            </div>
                            <div className="flex gap-2 p-1
                      bg-surface dark:bg-surface
                      border border-zinc-200
                      dark:border-white/10
                      rounded-2xl shadow-sm">
                                {[7, 30, 90].map(d => (
                                    <button
                                        key={d}
                                        onClick={() =>
                                            setAnalyticsDays(d)}
                                        className={`px-4 py-2
                                  rounded-xl text-sm
                                  font-bold transition-all
                                  ${analyticsDays === d
                                                ? 'bg-primary text-white shadow-md'
                                                : 'text-zinc-500 hover:text-primary hover:bg-zinc-100 dark:hover:bg-surface/10'
                                            }`}
                                    >
                                        {d}d
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                {
                                    label: 'Total Ratings',
                                    value: analyticsData
                                        .totalRatings,
                                    color: 'text-primary'
                                },
                                {
                                    label: 'Avg Rating',
                                    value: analyticsData
                                        .avgRating,
                                    color: 'text-emerald-500'
                                },
                                {
                                    label: 'Complaints',
                                    value: analyticsData
                                        .totalComplaints,
                                    color: 'text-red-500'
                                }
                            ].map(s => (
                                <div key={s.label}
                                    className="bg-surface
                          dark:bg-surface p-5
                          rounded-2xl border
                          border-zinc-200
                          dark:border-white/10
                          shadow-sm text-center">
                                    <p className={`text-3xl
                              font-heading font-black
                              ${s.color}`}>
                                        {s.value}
                                    </p>
                                    <p className="text-xs
                              font-bold text-zinc-400
                              uppercase tracking-widest
                              mt-1">
                                        {s.label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Ratings Trend Line Chart */}
                        <div className="bg-surface
                  dark:bg-surface p-6 rounded-2xl
                  border border-zinc-200
                  dark:border-white/10 shadow-sm">
                            <h3 className="font-heading
                      font-bold text-dark
                      text-on-surface mb-4
                      tracking-tight">
                                Ratings Trend
                            </h3>
                            {analyticsData.ratingsTrend
                                .length === 0 ? (
                                <div className="h-48 flex
                          items-center
                          justify-center
                          text-zinc-400 text-sm">
                                    No data for this period
                                </div>
                            ) : (
                                <ResponsiveContainer
                                    width="100%" height={200}>
                                    <LineChart
                                        data={analyticsData
                                            .ratingsTrend}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f0f0f0" />
                                        <XAxis
                                            dataKey="date"
                                            tick={{ fontSize: 10 }}
                                        />
                                        <YAxis
                                            domain={[0, 5]}
                                            tick={{ fontSize: 10 }}
                                        />
                                        <Tooltip />
                                        <Line
                                            type="monotone"
                                            dataKey="avg"
                                            name="Avg Rating"
                                            stroke="#0057FF"
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Two column charts */}
                        <div className="grid md:grid-cols-2
                  gap-6">

                            {/* Ratings by Meal */}
                            <div className="bg-surface
                      dark:bg-surface p-6
                      rounded-2xl border
                      border-zinc-200
                      dark:border-white/10 shadow-sm">
                                <h3 className="font-heading
                          font-bold text-dark
                          text-on-surface mb-4
                          tracking-tight">
                                    Avg Rating by Meal
                                </h3>
                                <ResponsiveContainer
                                    width="100%" height={180}>
                                    <BarChart
                                        data={analyticsData
                                            .ratingsByMeal}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f0f0f0" />
                                        <XAxis
                                            dataKey="meal"
                                            tick={{ fontSize: 10 }}
                                        />
                                        <YAxis
                                            domain={[0, 5]}
                                            tick={{ fontSize: 10 }}
                                        />
                                        <Tooltip />
                                        <Bar
                                            dataKey="avg"
                                            name="Avg Rating"
                                            fill="#0057FF"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Complaints by Meal */}
                            <div className="bg-surface
                      dark:bg-surface p-6
                      rounded-2xl border
                      border-zinc-200
                      dark:border-white/10 shadow-sm">
                                <h3 className="font-heading
                          font-bold text-dark
                          text-on-surface mb-4
                          tracking-tight">
                                    Complaints by Meal
                                </h3>
                                <ResponsiveContainer
                                    width="100%" height={180}>
                                    <BarChart
                                        data={analyticsData
                                            .complaintsData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f0f0f0" />
                                        <XAxis
                                            dataKey="meal"
                                            tick={{ fontSize: 10 }}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 10 }}
                                        />
                                        <Tooltip />
                                        <Bar
                                            dataKey="count"
                                            name="Complaints"
                                            fill="#ef4444"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Complaints by Day of Week */}
                            <div className="bg-surface
                      dark:bg-surface p-6
                      rounded-2xl border
                      border-zinc-200
                      dark:border-white/10 shadow-sm">
                                <h3 className="font-heading
                          font-bold text-dark
                          text-on-surface mb-4
                          tracking-tight">
                                    Complaints by Day of Week
                                </h3>
                                <ResponsiveContainer
                                    width="100%" height={180}>
                                    <BarChart
                                        data={analyticsData
                                            .complaintsByDay}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f0f0f0" />
                                        <XAxis
                                            dataKey="day"
                                            tick={{ fontSize: 10 }}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 10 }}
                                        />
                                        <Tooltip />
                                        <Bar
                                            dataKey="count"
                                            name="Complaints"
                                            fill="#f59e0b"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Participation by Hostel */}
                            <div className="bg-surface
                      dark:bg-surface p-6
                      rounded-2xl border
                      border-zinc-200
                      dark:border-white/10 shadow-sm">
                                <h3 className="font-heading
                          font-bold text-dark
                          text-on-surface mb-4
                          tracking-tight">
                                    Rating Participation
                                    by Hostel
                                </h3>
                                <ResponsiveContainer
                                    width="100%" height={180}>
                                    <BarChart
                                        data={analyticsData
                                            .participationByHostel}
                                        layout="vertical">
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f0f0f0" />
                                        <XAxis
                                            type="number"
                                            tick={{ fontSize: 10 }}
                                        />
                                        <YAxis
                                            dataKey="hostel"
                                            type="category"
                                            tick={{ fontSize: 10 }}
                                            width={50}
                                        />
                                        <Tooltip />
                                        <Bar
                                            dataKey="count"
                                            name="Ratings"
                                            fill="#10b981"
                                            radius={[0, 4, 4, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                );
};
