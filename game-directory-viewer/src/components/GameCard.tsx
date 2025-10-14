import type { FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';

interface GameCardProps {
    game: FlatGame;
    onClick?: () => void;
    showPreviewText?: boolean;
}

export function GameCard({ game, onClick, showPreviewText = true }: GameCardProps) {
    const { theme } = useTheme();
    
    return (
        <button
            onClick={onClick}
            className={`border rounded-xl p-6 text-left transition-all group w-full ${
                theme === 'dark'
                    ? 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600'
                    : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-blue-300'
            }`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className={`text-xl font-semibold mb-2 group-hover:text-blue-400 transition-colors ${
                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                    }`}>
                        {game.game}
                    </h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {game.publisher}
                    </p>
                </div>
                <div className="flex gap-2 ml-4">
                    {game.battle_ready && (
                        <span className="text-2xl" title="Battle Ready">⚔️</span>
                    )}
                    {game.vtt_ready && (
                        <span className="text-2xl" title="VTT Ready">🗺️</span>
                    )}
                </div>
            </div>

            {game.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {game.genres.slice(0, 3).map(genre => (
                        <span
                            key={genre}
                            className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                                theme === 'dark'
                                    ? 'bg-blue-900/50 text-blue-200 border-blue-700/30'
                                    : 'bg-blue-100 text-blue-700 border-blue-300'
                            }`}
                        >
                            {genre}
                        </span>
                    ))}
                    {game.genres.length > 3 && (
                        <span className="text-slate-500 text-xs">+{game.genres.length - 3}</span>
                    )}
                </div>
            )}

            {/* PDF Preview Text */}
            {showPreviewText && game.pdfs.length > 0 && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                    theme === 'dark' 
                        ? 'bg-slate-700/30 text-slate-300' 
                        : 'bg-slate-100 text-slate-700'
                }`}>
                    <div className="font-medium mb-1">Preview:</div>
                    {game.pdfs[0].preview_text ? (
                        <div className="italic line-clamp-3">{game.pdfs[0].preview_text}</div>
                    ) : (
                        <div className="text-slate-500 italic">
                            {game.pdfs[0].pages ? `${game.pdfs[0].pages} pages` : 'Image-based PDF'} - No text preview available
                        </div>
                    )}
                </div>
            )}

            <div className={`grid grid-cols-3 gap-4 pt-4 border-t ${
                theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'
            }`}>
                <div>
                    <div className="text-xs text-slate-500 mb-1">PDFs</div>
                    <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {game.pdf_count}
                    </div>
                </div>
                <div>
                    <div className="text-xs text-slate-500 mb-1">Pages</div>
                    <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {game.total_pages || 0}
                    </div>
                </div>
                <div>
                    <div className="text-xs text-slate-500 mb-1">Images</div>
                    <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {game.image_count}
                    </div>
                </div>
            </div>
        </button>
    );
}

