import { useState } from 'react';
import type { FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';
import { ViewToggle } from './ViewToggle.tsx';
import { GameCard } from './GameCard.tsx';
import { GameDetailModal } from './GameDetailModal.tsx';

interface PublisherDetailProps {
    flatGames: FlatGame[];
    publisher: string;
    onNavigate: (view: string) => void;
}

export function PublisherDetail({ flatGames, publisher, onNavigate }: PublisherDetailProps) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'pdfs' | 'pages'>('name');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [showPreviewText, setShowPreviewText] = useState(true);
    const [selectedGame, setSelectedGame] = useState<FlatGame | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
    const [selectedMoods, setSelectedMoods] = useState<string[]>([]);

    // Get all games from this publisher
    const publisherGames = flatGames.filter(g => g.publisher === publisher);

    // Calculate stats
    const totalPDFs = publisherGames.reduce((sum, g) => sum + g.pdf_count, 0);
    const totalImages = publisherGames.reduce((sum, g) => sum + g.image_count, 0);
    const totalPages = publisherGames.reduce((sum, g) => sum + (g.total_pages || 0), 0);
    
    // Collect all genres
    const allGenres = new Set<string>();
    publisherGames.forEach(game => game.genres.forEach(g => allGenres.add(g)));

    // Collect all moods
    const allMoods = new Set<string>();
    publisherGames.forEach(game => game.moods.forEach(m => allMoods.add(m)));

    const handleGameClick = (game: FlatGame) => {
        setSelectedGame(game);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedGame(null);
    };

    const toggleGenreFilter = (genre: string) => {
        setSelectedGenres(prev => 
            prev.includes(genre) 
                ? prev.filter(g => g !== genre)
                : [...prev, genre]
        );
    };

    const toggleMoodFilter = (mood: string) => {
        setSelectedMoods(prev => 
            prev.includes(mood) 
                ? prev.filter(m => m !== mood)
                : [...prev, mood]
        );
    };

    const clearFilters = () => {
        setSelectedGenres([]);
        setSelectedMoods([]);
    };

    // Filter games
    const filteredGames = publisherGames.filter(game => {
        const matchesSearch = game.game.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGenres = selectedGenres.length === 0 || selectedGenres.some(genre => game.genres.includes(genre));
        const matchesMoods = selectedMoods.length === 0 || selectedMoods.some(mood => game.moods.includes(mood));
        return matchesSearch && matchesGenres && matchesMoods;
    });

    // Sort games
    const sortedGames = [...filteredGames].sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.game.localeCompare(b.game);
            case 'pdfs':
                return b.pdf_count - a.pdf_count;
            case 'pages':
                return b.total_pages - a.total_pages;
            default:
                return 0;
        }
    });

    return (
        <div className="space-y-8">
            {/* Back Button */}
            <button
                onClick={() => onNavigate('publishers')}
                className={`flex items-center gap-2 transition-colors text-lg ${
                    theme === 'dark' 
                        ? 'text-slate-400 hover:text-white' 
                        : 'text-slate-600 hover:text-slate-900'
                }`}
            >
                <span>←</span>
                <span>Back to Publishers</span>
            </button>

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {publisher}
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {publisherGames.length} games • {totalPDFs} PDFs • {totalImages} images • {totalPages.toLocaleString()} pages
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
            {(allGenres.size > 0 || allMoods.size > 0) && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-2">
                            {/* Genres */}
                            {Array.from(allGenres).map(genre => (
                                <button
                                    key={genre}
                                    onClick={() => toggleGenreFilter(genre)}
                                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                        selectedGenres.includes(genre)
                                            ? theme === 'dark'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-blue-500 text-white'
                                            : theme === 'dark'
                                                ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50 hover:bg-blue-800/50'
                                                : 'bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-200'
                                    }`}
                                >
                                    {genre}
                                </button>
                            ))}
                            
                            {/* Moods */}
                            {Array.from(allMoods).map(mood => (
                                <button
                                    key={mood}
                                    onClick={() => toggleMoodFilter(mood)}
                                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                        selectedMoods.includes(mood)
                                            ? theme === 'dark'
                                                ? 'bg-purple-600 text-white'
                                                : 'bg-purple-500 text-white'
                                            : theme === 'dark'
                                                ? 'bg-purple-900/50 text-purple-300 border border-purple-700/50 hover:bg-purple-800/50'
                                                : 'bg-purple-100 text-purple-700 border border-purple-200 hover:bg-purple-200'
                                    }`}
                                >
                                    {mood}
                                </button>
                            ))}
                        </div>
                        {(selectedGenres.length > 0 || selectedMoods.length > 0) && (
                            <button
                                onClick={clearFilters}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    theme === 'dark'
                                        ? 'bg-red-700 text-white hover:bg-red-800'
                                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                                }`}
                            >
                                Clear All
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Sorting and Controls */}
            <div className={`flex gap-3 items-center justify-between p-4 rounded-xl ${
                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
            }`}>
                <div className="flex gap-3 items-center">
                    <span className={`font-semibold text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        Sort by:
                    </span>
                    {(['name', 'pdfs'] as const).map((sort) => (
                        <button
                            key={sort}
                            onClick={() => setSortBy(sort)}
                            className={`
                                px-4 py-2 rounded-lg font-medium transition-all text-sm
                                ${sortBy === sort
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : theme === 'dark'
                                        ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                                        : 'bg-white text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                                }
                            `}
                        >
                            {sort.charAt(0).toUpperCase() + sort.slice(1)}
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
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center ${
                                view === 'list'
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                        <button
                            onClick={() => setView('grid')}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center ${
                                view === 'grid'
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Games Content - List or Grid */}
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
                                    key={`${game.game}-${idx}`}
                                    onClick={() => handleGameClick(game)}
                                    className={`transition-colors group cursor-pointer ${
                                        theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-8 py-6">
                                        <div className="space-y-3">
                                            {/* Row 1: Game Name */}
                                            <div className="flex items-center gap-4">
                                                <div className={`font-bold text-2xl group-hover:text-blue-400 transition-colors ${
                                                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {game.game}
                                                </div>
                                            </div>

                                            {/* Row 2: Stats */}
                                            <div className="flex items-center gap-6">
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {game.pdf_count} PDFs
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {game.total_pages || 0} pages
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {game.image_count} images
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

                                            {/* Row 3: Genre Pills */}
                                            <div className="flex flex-wrap gap-2">
                                                {game.genres.map((genre, genreIdx) => (
                                                    <span
                                                        key={genreIdx}
                                                        className={`px-2 py-1 rounded-full text-sm font-medium ${
                                                            theme === 'dark'
                                                                ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50'
                                                                : 'bg-blue-100 text-blue-700 border border-blue-200'
                                                        }`}
                                                    >
                                                        {genre}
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
                            key={`${game.game}-${idx}`}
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

