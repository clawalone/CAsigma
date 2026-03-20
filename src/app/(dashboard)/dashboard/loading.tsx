export default function DashboardLoading() {
    return (
        <div className="flex flex-col gap-6 w-full max-w-[1200px] mx-auto animate-pulse">
            {/* Header Skeleton */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="h-9 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-2"></div>
                    <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-64"></div>
                </div>
                <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
            </div>

            {/* KPI Cards Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="p-5 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
                            <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        </div>
                        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mt-2"></div>
                    </div>
                ))}
            </div>

            {/* Chart Skeleton */}
            <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-6 h-[240px]">
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-4"></div>
                <div className="h-full bg-slate-100 dark:bg-slate-800 rounded"></div>
            </div>

            {/* Bottom Grid Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 h-[300px] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6"></div>
                <div className="lg:col-span-3 h-[300px] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6"></div>
            </div>
        </div>
    );
}
