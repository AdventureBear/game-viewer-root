import type { FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';

interface GameDetailModalProps {
    game: FlatGame | null;
    isOpen: boolean;
    onClose: () => void;
}

export function GameDetailModal({ game, isOpen, onClose }: GameDetailModalProps) {
    const { theme } = useTheme();

    if (!isOpen || !game) return null;

        // Check if this is a ZIP-only game (no PDFs, only archives) or single PDF
        const isZipOnly = game.pdf_count === 0 && game.archive_count > 0;
        const isSinglePdf = game.pdf_count === 1;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />
            
            {/* Modal */}
            <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border ${
                theme === 'dark'
                    ? 'bg-slate-900 border-slate-700'
                    : 'bg-white border-slate-200'
            }`}>
                {/* Header */}
                <div className={`flex items-center justify-between p-6 border-b ${
                    theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
                }`}>
                    <div>
                        <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                            {game.game}
                        </h2>
                        <p className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                            by {game.publisher}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className={`p-2 rounded-lg transition-colors ${
                            theme === 'dark'
                                ? 'hover:bg-slate-800 text-slate-400 hover:text-white'
                                : 'hover:bg-slate-100 text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                    {/* Stats - Only show if not ZIP-only and not single PDF */}
                    {!isZipOnly && !isSinglePdf && (
                        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 rounded-lg ${
                            theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'
                        }`}>
                            <div className="text-center">
                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                    {game.pdfs.length}
                                </div>
                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                    PDFs
                                </div>
                            </div>
                            <div className="text-center">
                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                    {game.total_pages}
                                </div>
                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                    Pages
                                </div>
                            </div>
                            <div className="text-center">
                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                    {game.image_count}
                                </div>
                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                    Images
                                </div>
                            </div>
                            <div className="text-center">
                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                    {game.vtt_file_count}
                                </div>
                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                    VTT Files
                                </div>
                            </div>
                        </div>
                    )}

                    {/* PDFs */}
                    <div className="space-y-4">
                        {game.pdfs.map((pdf, idx) => (
                            <div key={idx} className={`border rounded-lg p-4 ${
                                theme === 'dark' ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-slate-50'
                            }`}>
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {pdf.title}
                                        </h4>
                                        {pdf.author && (
                                            <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                by {pdf.author}
                                            </p>
                                        )}
                                    </div>
                                    <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                        {pdf.pages ? `${pdf.pages} pages` : 'Unknown pages'} • {pdf.size_human}
                                    </div>
                                </div>
                                
                                {/* Stats */}
                                <div className={`flex items-center gap-4 mb-3 text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                    <span>{pdf.pages ? `${pdf.pages} pages` : 'Unknown pages'}</span>
                                    <span>•</span>
                                    <span>{pdf.size_human}</span>
                                </div>
                                
                                {/* Preview Text - Always show */}
                                {pdf.preview_text ? (
                                    <div className={`mt-3 p-3 rounded-lg ${
                                        theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'
                                    }`}>
                                        <p className={`text-sm italic ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                                            {pdf.preview_text}
                                        </p>
                                    </div>
                                ) : (
                                    <div className={`mt-3 p-3 rounded-lg ${
                                        theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'
                                    }`}>
                                        <p className={`text-sm italic ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>
                                            {pdf.pages ? `${pdf.pages} pages` : 'Image-based PDF'} - No text preview available
                                        </p>
                                    </div>
                                )}

                                {/* Go to Directory Button */}
                                <div className="mt-3">
                                    <button
                                        onClick={async () => {
                                            // Extract directory path from rel_path and add base path
                                            const basePath = '/Users/suzanne2022/Documents/Personal/Gaming';
                                            const dirPath = pdf.rel_path.substring(0, pdf.rel_path.lastIndexOf('/'));
                                            const fullPath = `${basePath}/${dirPath}`;
                                            
                                            try {
                                                // Try to use the system's open command through a simple API
                                                const response = await fetch('/api/open-directory', {
                                                    method: 'POST',
                                                    headers: {
                                                        'Content-Type': 'application/json',
                                                    },
                                                    body: JSON.stringify({ path: fullPath })
                                                });
                                                
                                                if (response.ok) {
                                                    // Success - directory should be opening
                                                    return;
                                                }
                                            } catch (error) {
                                                console.log('API method failed, trying clipboard fallback');
                                            }
                                            
                                            // Fallback: Copy to clipboard
                                            try {
                                                await navigator.clipboard.writeText(fullPath);
                                                alert(`Directory path copied to clipboard:\n${fullPath}\n\nPaste this into Finder's Go > Go to Folder menu.`);
                                            } catch (err) {
                                                alert(`Directory path:\n${fullPath}\n\nCopy this path and use Finder's Go > Go to Folder menu.`);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            theme === 'dark'
                                                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 hover:text-slate-900'
                                        }`}
                                    >
                                        Copy Directory Path
                                    </button>
                                </div>

                                {/* Genres and Moods */}
                                {(pdf.genres.length > 0 || pdf.moods.length > 0) && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {pdf.genres.map((genre, genreIdx) => (
                                            <span
                                                key={genreIdx}
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    theme === 'dark'
                                                        ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50'
                                                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                                                }`}
                                            >
                                                {genre}
                                            </span>
                                        ))}
                                        {pdf.moods.map((mood, moodIdx) => (
                                            <span
                                                key={moodIdx}
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    theme === 'dark'
                                                        ? 'bg-purple-900/50 text-purple-300 border border-purple-700/50'
                                                        : 'bg-purple-100 text-purple-700 border border-purple-200'
                                                }`}
                                            >
                                                {mood}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
