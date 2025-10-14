import { useTheme } from '../context/ThemeContext.tsx';

interface ViewToggleProps {
    view: 'list' | 'grid';
    onChange: (view: 'list' | 'grid') => void;
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
    const { theme } = useTheme();
    
    return (
        <div className={`flex items-center gap-2 rounded-lg p-1 ${
            theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-100'
        }`}>
            <button
                onClick={() => onChange('list')}
                className={`
                    px-4 py-2 rounded-md transition-all text-sm font-medium flex items-center gap-2
                    ${view === 'list'
                        ? 'bg-blue-600 text-white'
                        : theme === 'dark'
                            ? 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }
                `}
                title="List View"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span>List</span>
            </button>
            <button
                onClick={() => onChange('grid')}
                className={`
                    px-4 py-2 rounded-md transition-all text-sm font-medium flex items-center gap-2
                    ${view === 'grid'
                        ? 'bg-blue-600 text-white'
                        : theme === 'dark'
                            ? 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }
                `}
                title="Grid View"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span>Grid</span>
            </button>
        </div>
    );
}

