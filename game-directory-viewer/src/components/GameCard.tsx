import type { FlatGame } from '../types';

interface GameCardProps {
    game: FlatGame;
    onClick?: () => void;
}

export function GameCard({ game, onClick }: GameCardProps) {
    return (
        <button
            onClick={onClick}
            className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-6 text-left hover:bg-slate-800/60 hover:border-slate-600 transition-all group w-full"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                        {game.game}
                    </h3>
                    <p className="text-sm text-slate-400">{game.publisher}</p>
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
                            className="px-3 py-1 bg-blue-900/50 text-blue-200 text-xs font-semibold rounded-full border border-blue-700/30"
                        >
                            {genre}
                        </span>
                    ))}
                    {game.genres.length > 3 && (
                        <span className="text-slate-500 text-xs">+{game.genres.length - 3}</span>
                    )}
                </div>
            )}

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700/50">
                <div>
                    <div className="text-xs text-slate-500 mb-1">PDFs</div>
                    <div className="text-lg font-bold text-white">{game.pdf_count}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-500 mb-1">Pages</div>
                    <div className="text-lg font-bold text-white">{game.total_pages || 0}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-500 mb-1">Images</div>
                    <div className="text-lg font-bold text-white">{game.image_count}</div>
                </div>
            </div>
        </button>
    );
}

