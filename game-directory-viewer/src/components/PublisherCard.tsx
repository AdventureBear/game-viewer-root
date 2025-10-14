import { useTheme } from '../context/ThemeContext.tsx';

interface PublisherCardProps {
    publisher: {
        name: string;
        games: number;
        pdfs: number;
        images: number;
        pages: number;
    };
    onClick?: () => void;
}

export function PublisherCard({ publisher, onClick }: PublisherCardProps) {
    const { theme } = useTheme();
    
    return (
        <button
            onClick={onClick}
            className={`border rounded-xl p-8 text-left transition-all group ${
                theme === 'dark'
                    ? 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50 hover:border-blue-500/50'
                    : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-blue-300'
            }`}
        >
            <div className="flex items-start justify-between mb-6">
                <span className="text-5xl">📚</span>
                <div className="text-right">
                    <div className={`text-4xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {publisher.games}
                    </div>
                    <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Games
                    </div>
                </div>
            </div>
            
            <h3 className={`text-2xl font-bold mb-4 group-hover:text-blue-400 transition-colors ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}>
                {publisher.name}
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <div className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>PDFs</div>
                    <div className={`font-bold text-xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {publisher.pdfs}
                    </div>
                </div>
                <div>
                    <div className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>Images</div>
                    <div className={`font-bold text-xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {publisher.images}
                    </div>
                </div>
            </div>
            
            {publisher.pages > 0 && (
                <div className={`mt-4 pt-4 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                    <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {publisher.pages.toLocaleString()} total pages
                    </div>
                </div>
            )}
        </button>
    );
}

