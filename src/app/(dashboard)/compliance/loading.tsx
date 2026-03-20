export default function ComplianceLoading() {
    return (
        <div className="flex flex-col gap-6 w-full max-w-[1440px] mx-auto animate-pulse">
            {/* Header Skeleton */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="h-9 bg-slate-200 dark:bg-slate-700 rounded w-64 mb-2"></div>
                    <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-80"></div>
                </div>
                <div className="flex gap-3">
                    <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
                    <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
                </div>
            </div>

            {/* Top Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                    <div key={i} className="p-6 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark h-[140px]"></div>
                ))}
            </div>

            {/* List Skeleton */}
            <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-6">
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-6"></div>
                <div className="space-y-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-20 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                    ))}
                </div>
            </div>
        </div>
    );
}
