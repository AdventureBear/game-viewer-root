import type { GameCatalog, FlatGame } from '../types';

interface OverviewProps {
    catalog: GameCatalog;
    flatGames: FlatGame[];
    onNavigate: (view: string) => void;
}

export function Overview({ catalog, flatGames, onNavigate }: OverviewProps) {
    const { scan_info, discovery } = catalog;

    const SummaryCard = ({ 
        title, 
        value, 
        subtitle, 
        icon, 
        color = 'blue',
        onClick 
    }: { 
        title: string; 
        value: string | number; 
        subtitle: string; 
        icon: string;
        color?: 'blue' | 'green' | 'purple' | 'amber';
        onClick?: () => void;
    }) => {
        const colorClasses = {
            blue: 'bg-slate-800/50 border-slate-700/50',
            green: 'bg-slate-800/50 border-slate-700/50',
            purple: 'bg-slate-800/50 border-slate-700/50',
            amber: 'bg-slate-800/50 border-slate-700/50',
        };

        return (
            <button
                onClick={onClick}
                disabled={!onClick}
                className={`
                    ${colorClasses[color]} 
                    border rounded-xl p-8 text-left transition-all
                    ${onClick ? 'hover:bg-slate-800/70 hover:border-slate-600 cursor-pointer' : 'cursor-default'}
                `}
            >
                <div className="flex items-start justify-between mb-6">
                    <div className="text-3xl opacity-70">{icon}</div>
                </div>
                <div className="text-4xl font-bold text-white mb-3">{value}</div>
                <div className="text-base font-medium text-slate-300 mb-2">{title}</div>
                <div className="text-sm text-slate-500">{subtitle}</div>
            </button>
        );
    };

    const QuickAccessCard = ({
        title,
        items,
        icon,
        viewId
    }: {
        title: string;
        items: Array<{ label: string; count: number }>;
        icon: string;
        viewId: string;
    }) => (
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-8">
            <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl opacity-70">{icon}</span>
                <h3 className="text-xl font-semibold text-white">{title}</h3>
            </div>
            <div className="space-y-3">
                {items.slice(0, 5).map((item, idx) => (
                    <button
                        key={idx}
                        onClick={() => onNavigate(viewId)}
                        className="w-full flex items-center justify-between p-4 bg-slate-700/20 hover:bg-slate-700/40 rounded-lg transition-all group"
                    >
                        <span className="text-slate-300 text-sm font-medium group-hover:text-white">
                            {item.label}
                        </span>
                        <span className="text-slate-500 text-sm font-semibold group-hover:text-slate-300">
                            {item.count}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );

    // Prepare top genres
    const topGenres = Object.entries(discovery.by_genre)
        .map(([genre, games]) => ({ label: genre, count: games.length }))
        .sort((a, b) => b.count - a.count);

    // Prepare top moods
    const topMoods = Object.entries(discovery.by_mood)
        .map(([mood, games]) => ({ label: mood, count: games.length }))
        .sort((a, b) => b.count - a.count);

    return (
        <div className="space-y-20">
            {/* Page Header */}
            <div className="mb-12">
                <h1 className="text-4xl font-semibold text-white mb-4">Game Library Overview</h1>
                <p className="text-lg text-slate-400">Your complete gaming collection at a glance</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <SummaryCard
                    icon="🎮"
                    value={scan_info.stats.games}
                    title="Total Games"
                    subtitle="Across all publishers"
                    color="blue"
                    onClick={() => onNavigate('all-games')}
                />
                <SummaryCard
                    icon="📄"
                    value={scan_info.stats.total_pdfs}
                    title="PDF Files"
                    subtitle="Rules, supplements, modules"
                    color="green"
                />
                <SummaryCard
                    icon="🖼️"
                    value={scan_info.stats.total_images}
                    title="Images"
                    subtitle="Maps, tokens, handouts"
                    color="purple"
                />
                <SummaryCard
                    icon="⚔️"
                    value={discovery.battle_ready?.length || 0}
                    title="Battle Ready"
                    subtitle="Games with maps"
                    color="amber"
                    onClick={() => onNavigate('battle-ready')}
                />
            </div>

            {/* Quick Access */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <QuickAccessCard
                    icon="🎭"
                    title="Top Genres"
                    items={topGenres}
                    viewId="genres"
                />
                <QuickAccessCard
                    icon="😈"
                    title="Top Moods"
                    items={topMoods}
                    viewId="moods"
                />
            </div>

            {/* Featured Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Forgotten Gems */}
                {discovery.forgotten_gems && discovery.forgotten_gems.length > 0 && (
                    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl opacity-70">💎</span>
                            <h3 className="text-xl font-semibold text-white">Forgotten Gems</h3>
                        </div>
                        <p className="text-slate-400 mb-6 text-sm">
                            Games you might have forgotten about
                        </p>
                        <div className="space-y-3 mb-6">
                            {discovery.forgotten_gems.slice(0, 3).map((gameRef, idx) => (
                                <div key={idx} className="bg-slate-700/20 rounded-lg p-4">
                                    <div className="font-medium text-white text-sm mb-1">{gameRef.game}</div>
                                    <div className="text-slate-500 text-xs">
                                        {gameRef.publisher}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => onNavigate('forgotten')}
                            className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all text-sm"
                        >
                            View All {discovery.forgotten_gems.length} Forgotten Gems
                        </button>
                    </div>
                )}

                {/* Complete Collections */}
                {discovery.complete_systems && discovery.complete_systems.length > 0 && (
                    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl opacity-70">📦</span>
                            <h3 className="text-xl font-semibold text-white">Complete Sets</h3>
                        </div>
                        <p className="text-slate-400 mb-6 text-sm">
                            Games with extensive content
                        </p>
                        <div className="space-y-3 mb-6">
                            {discovery.complete_systems.slice(0, 3).map((gameRef, idx) => (
                                <div key={idx} className="bg-slate-700/20 rounded-lg p-4">
                                    <div className="font-medium text-white text-sm mb-1">{gameRef.game}</div>
                                    <div className="text-slate-500 text-xs">
                                        {gameRef.publisher}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => onNavigate('complete')}
                            className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all text-sm"
                        >
                            View All {discovery.complete_systems.length} Complete Sets
                        </button>
                    </div>
                )}
            </div>

            {/* Action Items */}
            {(scan_info.stats.duplicate_groups > 0 || scan_info.stats.redundant_archives > 0) && (
                <div className="bg-amber-900/10 border border-amber-700/30 rounded-xl p-8">
                    <div className="flex items-start gap-4">
                        <span className="text-2xl opacity-70">⚠️</span>
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold text-white mb-3">Organization Tasks</h3>
                            <p className="text-slate-400 mb-6 text-sm">
                                You have some files that could be organized:
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {scan_info.stats.duplicate_groups > 0 && (
                                    <button
                                        onClick={() => onNavigate('duplicates')}
                                        className="px-4 py-2 bg-amber-700/50 hover:bg-amber-700/70 text-white font-medium rounded-lg transition-all text-sm"
                                    >
                                        {scan_info.stats.duplicate_groups} Duplicate Groups
                                    </button>
                                )}
                                {scan_info.stats.redundant_archives > 0 && (
                                    <button
                                        onClick={() => onNavigate('archives')}
                                        className="px-4 py-2 bg-amber-700/50 hover:bg-amber-700/70 text-white font-medium rounded-lg transition-all text-sm"
                                    >
                                        {scan_info.stats.redundant_archives} Redundant Archives
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

