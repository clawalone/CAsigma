export default function AiCfoLoading() {
    return (
        <div className="flex-1 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 animate-pulse">
            {/* Left Column Skeleton */}
            <div className="flex flex-col gap-6">
                <div>
                    <div className="h-9 bg-slate-200 dark:bg-slate-700 rounded w-48 mb-2"></div>
                    <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-64"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-28 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
                    ))}
                </div>
                <div className="h-[300px] bg-slate-200 dark:bg-slate-700 rounded-xl mt-2"></div>
            </div>

            {/* Chat Column Skeleton */}
            <div className="flex flex-col h-[calc(100vh-140px)] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                <div className="flex items-center gap-3 border-b border-border-light dark:border-border-dark pb-3 mb-4">
                    <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                    <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>

                <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                    <div className="self-end h-16 w-64 bg-slate-200 dark:bg-slate-700 rounded-t-xl rounded-bl-xl"></div>
                    <div className="self-start h-24 w-80 bg-slate-200 dark:bg-slate-700 rounded-t-xl rounded-br-xl"></div>
                    <div className="self-end h-12 w-48 bg-slate-200 dark:bg-slate-700 rounded-t-xl rounded-bl-xl"></div>
                </div>

                <div className="h-14 mt-4 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            </div>
        </div>
    );
}
