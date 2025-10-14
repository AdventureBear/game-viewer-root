import { useState } from 'react';
import type { FlatGame, GameCatalog } from '../types';
import { useTheme } from '../hooks/useTheme.ts';
import { ViewToggle } from './ViewToggle.tsx';
import { GameCard } from './GameCard.tsx';
import { GameDetailModal } from './GameDetailModal.tsx';

interface GenreMoodBrowserProps {
    games: FlatGame[];
    catalog: GameCatalog;
    type: 'genre' | 'mood';
    onNavigate: (view: string) => void;
}

export function GenreMoodBrowser({ games, catalog, type, onNavigate }: GenreMoodBrowserProps) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'publisher' | 'pdfs' | 'pages'>('name');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [showPreviewText, setShowPreviewText] = useState(true);
    const [selectedGame, setSelectedGame] = useState<FlatGame | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

    const handleGameClick = (game: FlatGame) => {
        setSelectedGame(game);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedGame(null);
    };

    const toggleFilter = (filterValue: string) => {
        setSelectedFilters(prev => 
            prev.includes(filterValue) 
                ? prev.filter(f => f !== filterValue)
                : [...prev, filterValue]
        );
    };

    const clearAllFilters = () => {
        setSelectedFilters([]);
    };

    // Get all available genres/moods from the catalog
    const availableFilters = type === 'genre' 
        ? Object.keys(catalog.discovery.by_genre)
        : Object.keys(catalog.discovery.by_mood);

    // Filter games based on selected filters
    const filteredGames = games.filter(game => {
        if (selectedFilters.length === 0) return true;
        
        const gameValues = type === 'genre' ? game.genres : game.moods;
        return selectedFilters.some(filter => 
            gameValues.some(value => 
                value.toLowerCase().replace(/\s+/g, ' ') === filter.toLowerCase().replace(/\s+/g, ' ')
            )
        );
    });

    // Apply search filter
    const searchFilteredGames = filteredGames.filter(game => 
        game.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.publisher.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort games
    const sortedGames = [...searchFilteredGames].sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.game.localeCompare(b.game);
            case 'publisher':
                return a.publisher.localeCompare(b.publisher);
            case 'pdfs':
                return b.pdf_count - a.pdf_count;
            case 'pages':
                return b.total_pages - a.total_pages;
            default:
                return 0;
        }
    });

    const typeLabel = type === 'genre' ? 'Genres' : 'Moods';
    const typeIcon = type === 'genre' ? '🎭' : '😈';

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        <button
                            onClick={() => onNavigate('overview')}
                            className={`text-sm font-medium transition-colors ${
                                theme === 'dark' 
                                    ? 'text-slate-400 hover:text-white' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            ← Back to Overview
                        </button>
                    </div>
                    <h1 className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Browse by {typeLabel}
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {sortedGames.length} games {selectedFilters.length > 0 ? `matching selected ${typeLabel.toLowerCase()}` : 'in your collection'}
                    </p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <input
                        type="text"
                        placeholder="Search games..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`px-3 py-2 text-lg border-2 rounded-xl focus:border-blue-500 focus:outline-none w-96 ${
                            theme === 'dark'
                                ? 'bg-slate-800 text-white border-slate-700 placeholder:text-slate-500'
                                : 'bg-white text-slate-900 border-slate-300 placeholder:text-slate-400'
                        }`}
                    />
                </div>
            </div>

            {/* Filter Pills */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Filter by {typeLabel}:
                    </h3>
                    {selectedFilters.length > 0 && (
                        <button
                            onClick={clearAllFilters}
                            className={`text-sm font-medium transition-colors ${
                                theme === 'dark' 
                                    ? 'text-slate-400 hover:text-white' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Clear All
                        </button>
                    )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                    {availableFilters
                        .map(filter => ({
                            filter,
                            count: type === 'genre' 
                                ? catalog.discovery.by_genre[filter]?.length || 0
                                : catalog.discovery.by_mood[filter]?.length || 0
                        }))
                        .sort((a, b) => b.count - a.count)
                        .map(({ filter, count }) => (
                            <button
                                key={filter}
                                onClick={() => toggleFilter(filter)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                    selectedFilters.includes(filter)
                                        ? theme === 'dark'
                                            ? 'bg-blue-600 text-white border border-blue-500'
                                            : 'bg-blue-500 text-white border border-blue-400'
                                        : theme === 'dark'
                                            ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 border border-slate-600'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                                }`}
                            >
                                {filter} ({count})
                            </button>
                        ))}
                </div>
            </div>

            {/* Sorting and Controls */}
            <div className={`flex gap-3 items-center justify-between p-4 rounded-xl ${
                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
            }`}>
                <div className="flex gap-3 items-center">
                    <span className={`font-semibold text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        Sort by:
                    </span>
                    {[
                        { key: 'name', label: 'Name' },
                        { key: 'publisher', label: 'Publisher' },
                        { key: 'pdfs', label: 'PDFs' },
                        { key: 'pages', label: 'Pages' }
                    ].map(({ key, label }) => (
                        <button
                            key={key}
                            onClick={() => setSortBy(key as any)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                sortBy === key
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                
                <div className="flex gap-4 items-center">
                    {/* Preview Toggle */}
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                            Preview
                        </span>
                        <button
                            onClick={() => setShowPreviewText(!showPreviewText)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                showPreviewText
                                    ? theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                                    : theme === 'dark' ? 'bg-slate-600' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    showPreviewText ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>
                    
                    {/* View Toggle Icons */}
                    <div className="flex gap-1">
                        <button
                            onClick={() => setView('list')}
                            className={`p-2 rounded-lg transition-colors ${
                                view === 'list'
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                            }`}
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                        <button
                            onClick={() => setView('grid')}
                            className={`p-2 rounded-lg transition-colors ${
                                view === 'grid'
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                            }`}
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Content - List or Grid */}
            {view === 'list' ? (
                <div className={`border-2 rounded-2xl overflow-hidden ${
                    theme === 'dark'
                        ? 'bg-slate-800/30 border-slate-700/50'
                        : 'bg-white border-slate-200'
                }`}>
                    <table className="w-full">
                        <thead className={theme === 'dark' ? 'bg-slate-800/80' : 'bg-slate-50'}>
                            <tr>
                                <th className={`text-left px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Games
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                            {sortedGames.map((game, idx) => (
                                <tr
                                    key={`${game.publisher}-${game.game}-${idx}`}
                                    onClick={() => handleGameClick(game)}
                                    className={`transition-colors group cursor-pointer ${
                                        theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-8 py-6">
                                        <div className="space-y-3">
                                            {/* Row 1: Game Name and Publisher */}
                                            <div className="flex items-center gap-4">
                                                <div className={`font-bold text-2xl group-hover:text-blue-400 transition-colors ${
                                                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {game.game}
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                    by {game.publisher}
                                                </div>
                                            </div>

                                            {/* Row 2: Stats */}
                                            <div className="flex items-center gap-6">
                                                <div className={`font-bold text-xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {game.pdf_count} PDFs
                                                </div>
                                                <div className="flex gap-2">
                                                    {game.battle_ready && (
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            theme === 'dark'
                                                                ? 'bg-green-900/50 text-green-300'
                                                                : 'bg-green-100 text-green-700'
                                                        }`}>
                                                            Battle Ready
                                                        </span>
                                                    )}
                                                    {game.vtt_ready && (
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            theme === 'dark'
                                                                ? 'bg-purple-900/50 text-purple-300'
                                                                : 'bg-purple-100 text-purple-700'
                                                        }`}>
                                                            VTT Ready
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Row 3: Genre/Mood Pills */}
                                            <div className="flex flex-wrap gap-2">
                                                {(type === 'genre' ? game.genres : game.moods).map((value, valueIdx) => (
                                                    <span
                                                        key={valueIdx}
                                                        className={`px-2 py-1 rounded-full text-sm font-medium ${
                                                            theme === 'dark'
                                                                ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50'
                                                                : 'bg-blue-100 text-blue-700 border border-blue-200'
                                                        }`}
                                                    >
                                                        {value}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Row 4: Preview Text */}
                                            {showPreviewText && (
                                                <div className={`text-sm ${
                                                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                                }`}>
                                                    {game.pdfs.length > 0 && game.pdfs[0].preview_text ? (
                                                        <div className="italic line-clamp-2">
                                                            {game.pdfs[0].preview_text}
                                                        </div>
                                                    ) : (
                                                        <div className="text-slate-500 italic">
                                                            {game.pdfs[0]?.pages ? `${game.pdfs[0].pages} pages` : 'Image-based PDF'} - No text preview available
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedGames.map((game, idx) => (
                        <GameCard
                            key={`${game.publisher}-${game.game}-${idx}`}
                            game={game}
                            onClick={() => handleGameClick(game)}
                            showPreviewText={showPreviewText}
                        />
                    ))}
                </div>
            )}
            
            {/* Game Detail Modal */}
            <GameDetailModal
                game={selectedGame}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
            />
        </div>
    );
}
