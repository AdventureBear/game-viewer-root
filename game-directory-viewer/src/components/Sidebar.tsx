import type { GameCatalog } from '../types';

interface SidebarProps {
    catalog: GameCatalog;
    activeView: string;
    onNavigate: (view: string) => void;
}

export function Sidebar({ catalog, activeView, onNavigate }: SidebarProps) {
    const NavItem = ({ id, icon, label, badge }: { id: string; icon: string; label: string; badge?: number }) => (
        <button
            onClick={() => onNavigate(id)}
            className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left
                ${activeView === id
                    ? 'bg-blue-600 text-white font-medium'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }
            `}
        >
            <span className="text-lg">{icon}</span>
            <span className="flex-1 text-sm">{label}</span>
            {badge !== undefined && (
                <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    activeView === id 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-slate-700 text-slate-400'
                }`}>
                    {badge}
                </span>
            )}
        </button>
    );

    return (
        <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
            {/* Logo */}
            <div className="px-6 py-8 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">🎮</span>
                    <span className="text-xl font-semibold text-white">Game Library</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto">
                {/* BROWSE */}
                <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                        Browse
                    </div>
                    <div className="space-y-1">
                        <NavItem id="overview" icon="🏠" label="Overview" />
                        <NavItem id="all-games" icon="🎲" label="All Games" badge={catalog.scan_info.stats.games} />
                        <NavItem id="publishers" icon="📚" label="Publishers" badge={catalog.scan_info.stats.publishers} />
                        <NavItem id="images" icon="🖼️" label="Images" badge={catalog.scan_info.stats.total_images} />
                    </div>
                </div>

                {/* FILTERS */}
                <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                        Filters
                    </div>
                    <div className="space-y-1">
                        <NavItem id="genres" icon="🎭" label="By Genre" />
                        <NavItem id="moods" icon="😈" label="By Mood" />
                        <NavItem id="battle-ready" icon="⚔️" label="Battle Ready" />
                        <NavItem id="vtt-ready" icon="🗺️" label="VTT Ready" />
                    </div>
                </div>

                {/* COLLECTIONS */}
                <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                        Collections
                    </div>
                    <div className="space-y-1">
                        <NavItem id="complete" icon="📦" label="Complete Sets" />
                        <NavItem id="forgotten" icon="💎" label="Forgotten Gems" />
                    </div>
                </div>

                {/* ORGANIZE */}
                <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 px-2">
                        Organize
                    </div>
                    <div className="space-y-1">
                        <NavItem 
                            id="duplicates" 
                            icon="🔄" 
                            label="Duplicates" 
                            badge={catalog.scan_info.stats.duplicate_groups} 
                        />
                        <NavItem 
                            id="archives" 
                            icon="📦" 
                            label="Archives" 
                            badge={catalog.scan_info.stats.redundant_archives} 
                        />
                    </div>
                </div>
            </nav>

            {/* Footer */}
            <div className="px-4 py-6 border-t border-slate-800">
                <div className="text-xs text-slate-500">
                    <div className="font-medium text-slate-400 mb-1">Last scan</div>
                    <div>{new Date(catalog.scan_info.scan_time).toLocaleDateString()}</div>
                </div>
            </div>
        </aside>
    );
}

