import { useState } from 'react';
import type { GameCatalog, FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';

interface OverviewProps {
    catalog: GameCatalog;
    flatGames: FlatGame[];
    onNavigate: (view: string) => void;
}

export function Overview({ catalog, flatGames, onNavigate }: OverviewProps) {
    const { scan_info, discovery } = catalog;
    const { theme } = useTheme();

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
        const colorClasses = theme === 'dark'
            ? {
                blue: 'bg-slate-800/50 border-slate-700/50',
                green: 'bg-slate-800/50 border-slate-700/50',
                purple: 'bg-slate-800/50 border-slate-700/50',
                amber: 'bg-slate-800/50 border-slate-700/50',
            }
            : {
                blue: 'bg-white border-slate-200',
                green: 'bg-white border-slate-200',
                purple: 'bg-white border-slate-200',
                amber: 'bg-white border-slate-200',
            };

        return (
            <button
                onClick={onClick}
                disabled={!onClick}
                className={`
                    ${colorClasses[color]} 
                    border rounded-xl p-8 text-left transition-all
                    ${onClick 
                        ? theme === 'dark'
                            ? 'hover:bg-slate-800/70 hover:border-slate-600 cursor-pointer'
                            : 'hover:bg-slate-50 hover:border-blue-300 cursor-pointer'
                        : 'cursor-default'
                    }
                `}
            >
                <div className="flex items-start justify-between mb-6">
                    <div className="text-3xl opacity-70">{icon}</div>
                </div>
                <div className={`text-4xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    {value}
                </div>
                <div className={`text-base font-medium mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                    {title}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>
                    {subtitle}
                </div>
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
    }) => {
        const [showAll, setShowAll] = useState(false);
        const displayItems = showAll ? items : items.slice(0, 5);
        const hasMore = items.length > 5;

        return (
            <div className={`rounded-xl p-8 border ${
                theme === 'dark' 
                    ? 'bg-slate-800/40 border-slate-700/50' 
                    : 'bg-white border-slate-200'
            }`}>
                <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl opacity-70">{icon}</span>
                    <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {title}
                    </h3>
                </div>
                <div className="space-y-3">
                    {displayItems.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => onNavigate(`${viewId}-${item.label.toLowerCase().replace(/\s+/g, '-')}`)}
                            className={`w-full flex items-center justify-between p-4 rounded-lg transition-all group ${
                                theme === 'dark'
                                    ? 'bg-slate-700/20 hover:bg-slate-700/40'
                                    : 'bg-slate-50 hover:bg-slate-100'
                            }`}
                        >
                            <span className={`text-sm font-medium ${
                                theme === 'dark' 
                                    ? 'text-slate-300 group-hover:text-white' 
                                    : 'text-slate-700 group-hover:text-slate-900'
                            }`}>
                                {item.label}
                            </span>
                            <span className={`text-sm font-semibold ${
                                theme === 'dark'
                                    ? 'text-slate-500 group-hover:text-slate-300'
                                    : 'text-slate-500 group-hover:text-slate-700'
                            }`}>
                                {item.count}
                            </span>
                        </button>
                    ))}
                    {hasMore && (
                        <button
                            onClick={() => setShowAll(!showAll)}
                            className={`w-full flex items-center justify-center p-4 rounded-lg transition-all ${
                                theme === 'dark'
                                    ? 'bg-slate-700/30 hover:bg-slate-700/50 text-slate-300'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                        >
                            <span className="font-medium">
                                {showAll ? 'Show Less' : `Show All ${items.length} ${title.toLowerCase()}`}
                            </span>
                        </button>
                    )}
                </div>
            </div>
        );
    };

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
                <h1 className={`text-4xl font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    Game Library Overview
                </h1>
                <p className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    Your complete gaming collection at a glance
                </p>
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
                    <div className={`rounded-xl p-8 border ${
                        theme === 'dark' 
                            ? 'bg-slate-800/40 border-slate-700/50' 
                            : 'bg-white border-slate-200'
                    }`}>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl opacity-70">💎</span>
                            <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                Forgotten Gems
                            </h3>
                        </div>
                        <p className={`mb-6 text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                            Games you might have forgotten about
                        </p>
                        <div className="space-y-3 mb-6">
                            {discovery.forgotten_gems.slice(0, 3).map((gameRef, idx) => (
                                <div key={idx} className={`rounded-lg p-4 ${
                                    theme === 'dark' ? 'bg-slate-700/20' : 'bg-slate-50'
                                }`}>
                                    <div className={`font-medium text-sm mb-1 ${
                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                    }`}>
                                        {gameRef.game}
                                    </div>
                                    <div className="text-slate-500 text-xs">
                                        {gameRef.publisher}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => onNavigate('forgotten')}
                            className={`w-full px-4 py-3 font-medium rounded-lg transition-all text-sm ${
                                theme === 'dark'
                                    ? 'bg-slate-700 hover:bg-slate-600 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                        >
                            View All {discovery.forgotten_gems.length} Forgotten Gems
                        </button>
                    </div>
                )}

                {/* Complete Collections */}
                {discovery.complete_systems && discovery.complete_systems.length > 0 && (
                    <div className={`rounded-xl p-8 border ${
                        theme === 'dark' 
                            ? 'bg-slate-800/40 border-slate-700/50' 
                            : 'bg-white border-slate-200'
                    }`}>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl opacity-70">📦</span>
                            <h3 className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                Complete Sets
                            </h3>
                        </div>
                        <p className={`mb-6 text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                            Games with extensive content
                        </p>
                        <div className="space-y-3 mb-6">
                            {discovery.complete_systems.slice(0, 3).map((gameRef, idx) => (
                                <div key={idx} className={`rounded-lg p-4 ${
                                    theme === 'dark' ? 'bg-slate-700/20' : 'bg-slate-50'
                                }`}>
                                    <div className={`font-medium text-sm mb-1 ${
                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                    }`}>
                                        {gameRef.game}
                                    </div>
                                    <div className="text-slate-500 text-xs">
                                        {gameRef.publisher}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => onNavigate('complete')}
                            className={`w-full px-4 py-3 font-medium rounded-lg transition-all text-sm ${
                                theme === 'dark'
                                    ? 'bg-slate-700 hover:bg-slate-600 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                        >
                            View All {discovery.complete_systems.length} Complete Sets
                        </button>
                    </div>
                )}
            </div>

            {/* Action Items */}
            {(scan_info.stats.duplicate_groups > 0 || scan_info.stats.redundant_archives > 0) && (
                <div className={`rounded-xl p-8 border ${
                    theme === 'dark'
                        ? 'bg-amber-900/10 border-amber-700/30'
                        : 'bg-amber-50 border-amber-200'
                }`}>
                    <div className="flex items-start gap-4">
                        <span className="text-2xl opacity-70">⚠️</span>
                        <div className="flex-1">
                            <h3 className={`text-xl font-semibold mb-3 ${
                                theme === 'dark' ? 'text-white' : 'text-amber-900'
                            }`}>
                                Organization Tasks
                            </h3>
                            <p className={`mb-6 text-sm ${
                                theme === 'dark' ? 'text-slate-400' : 'text-amber-800'
                            }`}>
                                You have some files that could be organized:
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {scan_info.stats.duplicate_groups > 0 && (
                                    <button
                                        onClick={() => onNavigate('duplicates')}
                                        className={`px-4 py-2 font-medium rounded-lg transition-all text-sm ${
                                            theme === 'dark'
                                                ? 'bg-amber-700/50 hover:bg-amber-700/70 text-white'
                                                : 'bg-amber-600 hover:bg-amber-700 text-white'
                                        }`}
                                    >
                                        {scan_info.stats.duplicate_groups} Duplicate Groups
                                    </button>
                                )}
                                {scan_info.stats.redundant_archives > 0 && (
                                    <button
                                        onClick={() => onNavigate('archives')}
                                        className={`px-4 py-2 font-medium rounded-lg transition-all text-sm ${
                                            theme === 'dark'
                                                ? 'bg-amber-700/50 hover:bg-amber-700/70 text-white'
                                                : 'bg-amber-600 hover:bg-amber-700 text-white'
                                        }`}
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

