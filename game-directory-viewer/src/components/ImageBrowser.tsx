import React, { useState, useEffect } from 'react';
import type { FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';

interface ImageBrowserProps {
    games: FlatGame[];
}

interface ImageWithMetadata {
    path: string;
    category: string;
    game: string;
    publisher: string;
    size_human?: string;
}

// Pagination component
function PaginationControls({ 
    currentPage, 
    totalPages, 
    onPageChange, 
    theme 
}: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    theme: 'light' | 'dark';
}) {
    if (totalPages <= 1) return null;

    return (
        <div className={`flex items-center justify-center gap-4 p-4 rounded-2xl ${
            theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
        }`}>
            <button
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 1
                        ? theme === 'dark'
                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : theme === 'dark'
                            ? 'bg-slate-600 text-white hover:bg-slate-500'
                            : 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-300'
                }`}
            >
                Previous
            </button>
            
            <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                        pageNum = i + 1;
                    } else if (currentPage <= 3) {
                        pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                    } else {
                        pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                        <button
                            key={pageNum}
                            onClick={() => onPageChange(pageNum)}
                            className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                                currentPage === pageNum
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                        : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-300'
                            }`}
                        >
                            {pageNum}
                        </button>
                    );
                })}
            </div>
            
            <button
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === totalPages
                        ? theme === 'dark'
                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : theme === 'dark'
                            ? 'bg-slate-600 text-white hover:bg-slate-500'
                            : 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-300'
                }`}
            >
                Next
            </button>
        </div>
    );
}

// Contact sheet component for image packs
function ContactSheet({ images, onImageClick, onClose, loadImage, getImagePreview, isImageLoading, getImageInfo }: {
    images: ImageWithMetadata[];
    onImageClick: (img: ImageWithMetadata) => void;
    onClose: () => void;
    loadImage: (path: string) => Promise<string | null>;
    getImagePreview: (path: string) => string | null;
    isImageLoading: (path: string) => boolean;
    getImageInfo: (path: string, category?: string) => {
        filename: string;
        extension: string;
        isImage: boolean;
        isZipContent: boolean;
        fullPath: string;
        displayPath: string;
    };
}) {
    const { theme } = useTheme();
    
    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl max-w-7xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Image Pack ({images.length} images)
                        </h3>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="p-4 max-h-[calc(90vh-80px)] overflow-auto">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                        {images.map((img, idx) => (
                            <div
                                key={`${img.path}-${idx}`}
                                className="aspect-square bg-slate-100 dark:bg-slate-700 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => onImageClick(img)}
                            >
                                <ImagePreview 
                                    img={img} 
                                    size="card" 
                                    onClick={() => onImageClick(img)}
                                    loadImage={loadImage}
                                    getImagePreview={getImagePreview}
                                    isImageLoading={isImageLoading}
                                    getImageInfo={getImageInfo}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Image preview component with auto-loading
function ImagePreview({ 
    img, 
    size = 'large', 
    onClick,
    loadImage,
    getImagePreview,
    isImageLoading,
    getImageInfo
}: { 
    img: ImageWithMetadata; 
    size?: 'small' | 'large' | 'card'; 
    onClick?: () => void;
    loadImage: (path: string) => Promise<string | null>;
    getImagePreview: (path: string) => string | null;
    isImageLoading: (path: string) => boolean;
    getImageInfo: (path: string, category?: string) => {
        filename: string;
        extension: string;
        isImage: boolean;
        isZipContent: boolean;
        fullPath: string;
        displayPath: string;
    };
}) {
    const { theme } = useTheme();

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'map': return '🗺️';
            case 'character': return '👤';
            case 'token': return '👾';
            case 'handout': return '📄';
            case 'terrain': return '🏔️';
            case 'topograph': return '📊';
            case 'stats': return '📈';
            case 'whaleship': return '🚢';
            case 'duplicates': return '📋';
            case 'discovery': return '🔍';
            case 'zip': return '📦';
            default: return '🖼️';
        }
    };

    const getCategoryColor = (category: string) => {
        const colors = {
            map: theme === 'dark' ? 'bg-green-900/50 text-green-300 border-green-700/50' : 'bg-green-100 text-green-700 border-green-200',
            character: theme === 'dark' ? 'bg-blue-900/50 text-blue-300 border-blue-700/50' : 'bg-blue-100 text-blue-700 border-blue-200',
            token: theme === 'dark' ? 'bg-purple-900/50 text-purple-300 border-purple-700/50' : 'bg-purple-100 text-purple-700 border-purple-200',
            handout: theme === 'dark' ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700/50' : 'bg-yellow-100 text-yellow-700 border-yellow-200',
            terrain: theme === 'dark' ? 'bg-orange-900/50 text-orange-300 border-orange-700/50' : 'bg-orange-100 text-orange-700 border-orange-200',
            topograph: theme === 'dark' ? 'bg-indigo-900/50 text-indigo-300 border-indigo-700/50' : 'bg-indigo-100 text-indigo-700 border-indigo-200',
            stats: theme === 'dark' ? 'bg-pink-900/50 text-pink-300 border-pink-700/50' : 'bg-pink-100 text-pink-700 border-pink-200',
            whaleship: theme === 'dark' ? 'bg-cyan-900/50 text-cyan-300 border-cyan-700/50' : 'bg-cyan-100 text-cyan-700 border-cyan-200',
            duplicates: theme === 'dark' ? 'bg-red-900/50 text-red-300 border-red-700/50' : 'bg-red-100 text-red-700 border-red-200',
            discovery: theme === 'dark' ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700/50' : 'bg-emerald-100 text-emerald-700 border-emerald-200',
            zip: theme === 'dark' ? 'bg-amber-900/50 text-amber-300 border-amber-700/50' : 'bg-amber-100 text-amber-700 border-amber-200',
        };
        return colors[category as keyof typeof colors] || (theme === 'dark' ? 'bg-slate-700/50 text-slate-300 border-slate-600/50' : 'bg-slate-100 text-slate-700 border-slate-200');
    };

    // Auto-load image when component mounts
    useEffect(() => {
        const imageInfo = getImageInfo(img.path, img.category);
        if (imageInfo.isImage) {
            loadImage(img.path);
        }
    }, [img.path]);

    const imageUrl = getImagePreview(img.path);
    const isLoading = isImageLoading(img.path);
    const imageInfo = getImageInfo(img.path);
    
    const sizeClasses = size === 'large' ? 'w-40 h-40' : size === 'card' ? 'w-full h-full' : 'w-32 h-32';
    const iconSize = size === 'large' ? 'text-4xl' : size === 'card' ? 'text-6xl' : 'text-3xl';
    
    if (isLoading) {
        return (
            <div className={`${sizeClasses} bg-slate-200 dark:bg-slate-700 ${size === 'card' ? 'rounded-none' : 'rounded-lg'} flex items-center justify-center`}>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
        if (imageUrl && imageInfo.isImage) {
            return (
                <img
                    src={imageUrl}
                    alt={img.path.split('/').pop()}
                    className={`${sizeClasses} object-cover ${size === 'card' ? 'rounded-none' : 'rounded-lg'} cursor-pointer hover:opacity-80 transition-opacity hover:scale-105`}
                    onClick={onClick}
                    onError={() => {
                        console.warn(`Failed to load image: ${img.path}`);
                    }}
                />
            );
        }

        // Show ZIP content with special icon
        if (imageInfo.isZipContent) {
            return (
                <button
                    onClick={onClick}
                    className={`${sizeClasses} bg-amber-100 dark:bg-amber-900/30 ${size === 'card' ? 'rounded-none' : 'rounded-lg'} flex flex-col items-center justify-center hover:bg-amber-200 dark:hover:bg-amber-800/40 transition-colors group hover:scale-105 shadow-lg`}
                    title={`ZIP Content: ${imageInfo.filename} - Click to copy path: ${imageInfo.fullPath}`}
                >
                    <span className={iconSize}>📦</span>
                    <span className="text-sm text-amber-700 dark:text-amber-300 group-hover:text-amber-800 dark:group-hover:text-amber-200 mt-2 font-medium">
                        ZIP
                    </span>
                </button>
            );
        }

        return (
            <button
                onClick={onClick}
                className={`${sizeClasses} bg-slate-200 dark:bg-slate-700 ${size === 'card' ? 'rounded-none' : 'rounded-lg'} flex flex-col items-center justify-center hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors group hover:scale-105`}
                title={imageInfo.isImage ? `Click to view full size` : `Click to copy path: ${imageInfo.fullPath}`}
            >
                <span className={iconSize}>{getCategoryIcon(img.category)}</span>
                <span className="text-sm text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 mt-2">
                    {imageInfo.extension.toUpperCase()}
                </span>
            </button>
        );
}

export function ImageBrowser({ games }: ImageBrowserProps) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const [filterPublisher, setFilterPublisher] = useState<string>('all');
    const [filterGame, setFilterGame] = useState<string>('all');
    const [excludeZip, setExcludeZip] = useState<boolean>(false);

    const [view, setView] = useState<'list' | 'grid' | 'contact'>('list');
    const [showPreview, setShowPreview] = useState(true);
    const [sortBy, setSortBy] = useState<'name' | 'game' | 'publisher' | 'category'>('name');
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(50);

    const [selectedImage, setSelectedImage] = useState<ImageWithMetadata | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [contactSheetImages, setContactSheetImages] = useState<ImageWithMetadata[]>([]);
    const [isContactSheetOpen, setIsContactSheetOpen] = useState(false);

    // Collect all images from all games - FIXED to get all images
    const allImages: ImageWithMetadata[] = games.flatMap(game =>
        game.images.map(img => ({
            path: img.path,
            category: img.category,
            game: game.game,
            publisher: game.publisher,
            size_human: img.size
        }))
    );

    // Reset game filter when publisher changes
    React.useEffect(() => {
        if (filterPublisher !== 'all') {
            const availableGames = Array.from(new Set(
                allImages
                    .filter(img => img.publisher === filterPublisher)
                    .map(img => img.game)
            ));
            
            // If current game is not available for this publisher, reset to 'all'
            if (filterGame !== 'all' && !availableGames.includes(filterGame)) {
                setFilterGame('all');
            }
        }
    }, [filterPublisher, filterGame, allImages]);

    // Reset to page 1 when filters change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, filterType, filterPublisher, filterGame, sortBy, excludeZip]);

    // Image loading state and functions
    const [imageCache, setImageCache] = useState<Map<string, string>>(new Map());
    const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());

    const loadImage = async (imagePath: string): Promise<string | null> => {
        if (imageCache.has(imagePath)) {
            return imageCache.get(imagePath) || null;
        }

        if (loadingImages.has(imagePath)) {
            return null;
        }

        setLoadingImages(prev => new Set(prev).add(imagePath));

        try {
            const imageUrl = `http://localhost:3001/gaming/${imagePath}`;
            console.log(`Loading image: ${imageUrl}`);
            
            const imgElement = new Image();
            await new Promise((resolve, reject) => {
                imgElement.onload = () => {
                    console.log(`Successfully loaded: ${imageUrl}`);
                    resolve(imageUrl);
                };
                imgElement.onerror = (error) => {
                    console.error(`Failed to load image: ${imageUrl}`, error);
                    reject(error);
                };
                imgElement.src = imageUrl;
            });

            setImageCache(prev => new Map(prev).set(imagePath, imageUrl));
            return imageUrl;
        } catch (error) {
            console.warn(`Failed to load image: ${imagePath}`, error);
            return null;
        } finally {
            setLoadingImages(prev => {
                const newSet = new Set(prev);
                newSet.delete(imagePath);
                return newSet;
            });
        }
    };

    const getImagePreview = (imagePath: string) => {
        return imageCache.get(imagePath) || null;
    };

    const isImageLoading = (imagePath: string) => {
        return loadingImages.has(imagePath);
    };

    const getImageInfo = (imagePath: string, category?: string) => {
        const filename = imagePath.split('/').pop() || '';
        const extension = filename.split('.').pop()?.toLowerCase() || '';
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff', 'tif'];
        const isImage = imageExtensions.includes(extension);
        
        // Check if this is ZIP content based on the category (more reliable than path patterns)
        const isZipContent = category === 'zip';
        
        // For ZIP content, show a more meaningful path
        let displayPath = imagePath;
        if (isZipContent) {
            // Try to extract the ZIP filename from the path
            const pathParts = imagePath.split('/');
            if (pathParts.length > 1) {
                // Show the ZIP file name instead of the internal path
                displayPath = `ZIP: ${pathParts[0] || 'Unknown Archive'}`;
            }
        }
        
        return {
            filename,
            extension,
            isImage: isImage && !isZipContent, // Only treat as image if it's not in a ZIP
            isZipContent,
            fullPath: `/Users/suzanne2022/Documents/Personal/Gaming/${imagePath}`,
            displayPath
        };
    };

    // Get unique publishers and games for filtering
    const uniquePublishers = Array.from(new Set(allImages.map(img => img.publisher))).sort();
    
    // Get games filtered by selected publisher
    const uniqueGames = React.useMemo(() => {
        if (filterPublisher === 'all') {
            return Array.from(new Set(allImages.map(img => img.game))).sort();
        } else {
            return Array.from(new Set(
                allImages
                    .filter(img => img.publisher === filterPublisher)
                    .map(img => img.game)
            )).sort();
        }
    }, [allImages, filterPublisher]);

    // Filter images based on search query, type, publisher, game, and ZIP exclusion
    const filteredImages = allImages.filter(img => {
        const matchesSearch = searchQuery.toLowerCase().split(' ').every(term =>
            img.path.toLowerCase().includes(term) ||
            img.game.toLowerCase().includes(term) ||
            img.publisher.toLowerCase().includes(term) ||
            img.category.toLowerCase().includes(term)
        );
        
        // Handle ZIP exclusion: if excludeZip is true, always exclude ZIP files regardless of other filters
        if (excludeZip && img.category === 'zip') {
            return false;
        }
        
        const matchesType = filterType === 'all' || img.category === filterType;
        const matchesPublisher = filterPublisher === 'all' || img.publisher === filterPublisher;
        const matchesGame = filterGame === 'all' || img.game === filterGame;
        
        return matchesSearch && matchesType && matchesPublisher && matchesGame;
    });

    // Sort images
    const sortedImages = React.useMemo(() => {
        const sorted = [...filteredImages];
        if (sortBy === 'name') {
            sorted.sort((a, b) => a.path.split('/').pop()!.localeCompare(b.path.split('/').pop()!));
        } else if (sortBy === 'game') {
            sorted.sort((a, b) => a.game.localeCompare(b.game));
        } else if (sortBy === 'publisher') {
            sorted.sort((a, b) => a.publisher.localeCompare(b.publisher));
        } else if (sortBy === 'category') {
            sorted.sort((a, b) => a.category.localeCompare(b.category));
        }
        return sorted;
    }, [filteredImages, sortBy]);

    // Pagination calculations
    const totalPages = Math.ceil(sortedImages.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentPageImages = sortedImages.slice(startIndex, endIndex);

    // Calculate category stats dynamically
    const categoryStats = React.useMemo(() => {
        const stats: Record<string, number> = {};
        allImages.forEach(img => {
            stats[img.category] = (stats[img.category] || 0) + 1;
        });
        return stats;
    }, [allImages]);

    // Get unique categories for filtering
    const uniqueCategories = React.useMemo(() => {
        return Array.from(new Set(allImages.map(img => img.category))).sort();
    }, [allImages]);

    // Group images by directory for contact sheet view
    const imageGroups = React.useMemo(() => {
        const groups = new Map<string, ImageWithMetadata[]>();
        
        allImages.forEach(img => {
            const dirPath = img.path.substring(0, img.path.lastIndexOf('/'));
            if (!groups.has(dirPath)) {
                groups.set(dirPath, []);
            }
            groups.get(dirPath)!.push(img);
        });

        // Only show groups with 3+ images as "packs"
        return Array.from(groups.entries())
            .filter(([_, images]) => images.length >= 3)
            .map(([dirPath, images]) => ({
                dirPath,
                images: images.sort((a, b) => a.path.localeCompare(b.path))
            }));
    }, [allImages]);

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'map': return '🗺️';
            case 'character': return '👤';
            case 'token': return '👾';
            case 'handout': return '📄';
            case 'terrain': return '🏔️';
            case 'topograph': return '📊';
            case 'stats': return '📈';
            case 'whaleship': return '🚢';
            case 'duplicates': return '📋';
            case 'discovery': return '🔍';
            case 'zip': return '📦';
            default: return '🖼️';
        }
    };

    const getCategoryColor = (category: string) => {
        const colors = {
            map: theme === 'dark' ? 'bg-green-900/50 text-green-300 border-green-700/50' : 'bg-green-100 text-green-700 border-green-200',
            character: theme === 'dark' ? 'bg-blue-900/50 text-blue-300 border-blue-700/50' : 'bg-blue-100 text-blue-700 border-blue-200',
            token: theme === 'dark' ? 'bg-purple-900/50 text-purple-300 border-purple-700/50' : 'bg-purple-100 text-purple-700 border-purple-200',
            handout: theme === 'dark' ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700/50' : 'bg-yellow-100 text-yellow-700 border-yellow-200',
            terrain: theme === 'dark' ? 'bg-orange-900/50 text-orange-300 border-orange-700/50' : 'bg-orange-100 text-orange-700 border-orange-200',
            topograph: theme === 'dark' ? 'bg-indigo-900/50 text-indigo-300 border-indigo-700/50' : 'bg-indigo-100 text-indigo-700 border-indigo-200',
            stats: theme === 'dark' ? 'bg-pink-900/50 text-pink-300 border-pink-700/50' : 'bg-pink-100 text-pink-700 border-pink-200',
            whaleship: theme === 'dark' ? 'bg-cyan-900/50 text-cyan-300 border-cyan-700/50' : 'bg-cyan-100 text-cyan-700 border-cyan-200',
            duplicates: theme === 'dark' ? 'bg-red-900/50 text-red-300 border-red-700/50' : 'bg-red-100 text-red-700 border-red-200',
            discovery: theme === 'dark' ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700/50' : 'bg-emerald-100 text-emerald-700 border-emerald-200',
            zip: theme === 'dark' ? 'bg-amber-900/50 text-amber-300 border-amber-700/50' : 'bg-amber-100 text-amber-700 border-amber-200',
        };
        return colors[category as keyof typeof colors] || (theme === 'dark' ? 'bg-slate-700/50 text-slate-300 border-slate-600/50' : 'bg-slate-100 text-slate-700 border-slate-200');
    };

    // Open full-screen modal
    const openImageModal = async (img: ImageWithMetadata) => {
        console.log('Opening modal for image:', img.path);
        setSelectedImage(img);
        setIsModalOpen(true);
        // Pre-load the full image if not already loaded
        if (!imageCache.has(img.path) && !loadingImages.has(img.path)) {
            await loadImage(img.path);
        }
    };

    // Close modal
    const closeImageModal = () => {
        setIsModalOpen(false);
        setSelectedImage(null);
    };

    // Open contact sheet for image pack
    const openContactSheet = (images: ImageWithMetadata[]) => {
        setContactSheetImages(images);
        setIsContactSheetOpen(true);
    };

    // Close contact sheet
    const closeContactSheet = () => {
        setIsContactSheetOpen(false);
        setContactSheetImages([]);
    };

    return (
        <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Image Browser
                        <span className={`ml-4 text-lg font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                            {allImages.length} images • {Object.entries(categoryStats).map(([cat, count]) => `${count} ${cat}`).join(' • ')}
                        </span>
                    </h1>
                    <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        Showing {startIndex + 1}-{Math.min(endIndex, sortedImages.length)} of {sortedImages.length} images
                        {totalPages > 1 && (
                            <span className="ml-2">
                                (Page {currentPage} of {totalPages})
                            </span>
                        )}
                    </div>
                </div>

            {/* Controls Bar */}
            <div className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl ${
                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
            }`}>
                {/* Search Input */}
                <input
                    type="text"
                    placeholder="Search images..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`flex-1 min-w-[150px] px-3 py-2 rounded-lg text-sm ${
                        theme === 'dark'
                            ? 'bg-slate-700 text-white placeholder-slate-400 border border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                            : 'bg-white text-slate-900 placeholder-slate-500 border border-slate-300 focus:border-blue-500 focus:ring-blue-500'
                    }`}
                />

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilterType('all')}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                            filterType === 'all'
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                    >
                        🖼️ All ({allImages.length})
                    </button>
                    {uniqueCategories.map(category => (
                        <button
                            key={category}
                            onClick={() => setFilterType(category)}
                            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                                filterType === category
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                        >
                            {getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)} ({categoryStats[category] || 0})
                        </button>
                    ))}
                </div>

                {/* Publisher Filter */}
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Publisher:</span>
                    <select
                        value={filterPublisher}
                        onChange={(e) => setFilterPublisher(e.target.value)}
                        className={`px-3 py-2 rounded-lg text-sm ${
                            theme === 'dark'
                                ? 'bg-slate-700 text-white border border-slate-600'
                                : 'bg-white text-slate-900 border border-slate-300'
                        }`}
                    >
                        <option value="all">All Publishers</option>
                        {uniquePublishers.map(publisher => (
                            <option key={publisher} value={publisher}>{publisher}</option>
                        ))}
                    </select>
                </div>

                {/* Game Filter */}
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        Game{filterPublisher !== 'all' ? ` (${filterPublisher})` : ''}:
                        {filterPublisher !== 'all' && (
                            <span className={`ml-1 text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                ({uniqueGames.length})
                            </span>
                        )}
                    </span>
                    <select
                        value={filterGame}
                        onChange={(e) => setFilterGame(e.target.value)}
                        className={`px-3 py-2 rounded-lg text-sm ${
                            theme === 'dark'
                                ? 'bg-slate-700 text-white border border-slate-600'
                                : 'bg-white text-slate-900 border border-slate-300'
                        }`}
                    >
                        <option value="all">
                            {filterPublisher !== 'all' ? `All ${filterPublisher} Games` : 'All Games'}
                        </option>
                        {uniqueGames.map(game => (
                            <option key={game} value={game}>{game}</option>
                        ))}
                    </select>
                </div>

                {/* Sort By */}
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Sort by:</span>
                    {['name', 'game', 'publisher', 'category'].map(option => (
                        <button
                            key={option}
                            onClick={() => setSortBy(option as any)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm ${
                                sortBy === option
                                    ? theme === 'dark'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-500 text-white'
                                    : theme === 'dark'
                                        ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                        >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                        </button>
                    ))}
                </div>

                    {/* Preview Toggle */}
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Preview:</span>
                        <button
                            onClick={() => setShowPreview(!showPreview)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                showPreview
                                    ? 'bg-green-600'
                                    : theme === 'dark' ? 'bg-slate-600' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    showPreview ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>

                    {/* Exclude ZIP Toggle */}
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Exclude ZIP:</span>
                        <button
                            onClick={() => setExcludeZip(!excludeZip)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                excludeZip
                                    ? 'bg-red-600'
                                    : theme === 'dark' ? 'bg-slate-600' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    excludeZip ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>

                {/* Items per page */}
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Per page:</span>
                    <select
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                        className={`px-3 py-2 rounded-lg text-sm ${
                            theme === 'dark'
                                ? 'bg-slate-700 text-white border border-slate-600'
                                : 'bg-white text-slate-900 border border-slate-300'
                        }`}
                    >
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                        <option value={200}>200</option>
                    </select>
                </div>

                {/* View Toggles */}
                <div className="flex items-center gap-2">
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
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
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
                    <button
                        onClick={() => setView('contact')}
                        className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center ${
                            view === 'contact'
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                        }`}
                        title="Contact Sheet View"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Images Content - List, Grid, or Contact Sheet */}
            {view === 'list' ? (
                <div className={`border-2 rounded-2xl overflow-hidden ${
                    theme === 'dark'
                        ? 'bg-slate-800/30 border-slate-700/50'
                        : 'bg-white border-slate-200'
                }`}>
                    <table className="w-full">
                        <thead className={theme === 'dark' ? 'bg-slate-800/80' : 'bg-slate-50'}>
                            <tr>
                                <th className={`text-left px-4 py-5 text-base font-bold uppercase tracking-wide w-32 ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Preview
                                </th>
                                <th className={`text-left px-4 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Images
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                                {currentPageImages.length === 0 ? (
                                <tr>
                                    <td colSpan={2} className="px-8 py-12 text-center">
                                        <div className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                            No images found matching your criteria
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                    currentPageImages.map((img, idx) => (
                                    <tr
                                        key={`${img.path}-${idx}`}
                                        className={`transition-colors group ${
                                            theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                        }`}
                                    >
                                        {/* Thumbnail column */}
                                        <td className="px-4 py-6 w-32">
                                            {showPreview ? (
                                                <ImagePreview 
                                                    img={img}
                                                    size="small"
                                                    onClick={() => openImageModal(img)}
                                                    loadImage={loadImage}
                                                    getImagePreview={getImagePreview}
                                                    isImageLoading={isImageLoading}
                                                    getImageInfo={getImageInfo}
                                                />
                                            ) : (
                                                <div 
                                                    className="w-24 h-24 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                                                    onClick={() => openImageModal(img)}
                                                >
                                                    <span className="text-2xl">{getCategoryIcon(img.category)}</span>
                                                </div>
                                            )}
                                        </td>
                                        
                                        {/* Text content column */}
                                        <td className="px-4 py-6">
                                            <div className="space-y-2">
                                                {/* Image Name and Category */}
                                                <div className="flex items-center justify-between">
                                                    <div className={`font-bold text-xl group-hover:text-blue-400 transition-colors ${
                                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                    }`}>
                                                        {img.path.split('/').pop()?.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')}
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(img.category)}`}>
                                                        {img.category}
                                                    </span>
                                                </div>

                                                {/* Game and Publisher */}
                                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                    <div className="font-semibold">{img.game}</div>
                                                    <div>by {img.publisher}</div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            ) : view === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {currentPageImages.length === 0 ? (
                        <div className={`col-span-full text-center py-12 text-lg ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                            No images found matching your criteria
                        </div>
                    ) : (
                        sortedImages.map((img, idx) => {
                            // Format filename: remove extension, replace underscores and hyphens with spaces
                            const filename = img.path.split('/').pop() || '';
                            const nameWithoutExt = filename.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
                            
                            return (
                                <div key={`${img.path}-${idx}`} className="space-y-2">
                                    {/* Text above the card - left justified with fixed height */}
                                    <div className="text-left h-16 flex flex-col justify-center">
                                        <div className={`font-bold text-lg line-clamp-2 ${
                                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                                        }`}>
                                            {nameWithoutExt}
                                        </div>
                                        <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                            <span className="font-semibold">{img.game}</span> by {img.publisher}
                                        </div>
                                    </div>

                                    {/* Image card - image fills the entire card with box shadow */}
                                    <div
                                        className={`rounded-xl overflow-hidden transition-all group cursor-pointer shadow-lg hover:shadow-xl ${
                                            theme === 'dark'
                                                ? 'bg-slate-800/40 hover:bg-slate-800/60'
                                                : 'bg-white hover:bg-slate-50'
                                        }`}
                                        onClick={() => openImageModal(img)}
                                    >
                                        {showPreview ? (
                                            <div className="aspect-square">
                                                <ImagePreview 
                                                    img={img}
                                                    size="card"
                                                    onClick={() => openImageModal(img)}
                                                    loadImage={loadImage}
                                                    getImagePreview={getImagePreview}
                                                    isImageLoading={isImageLoading}
                                                    getImageInfo={getImageInfo}
                                                />
                                            </div>
                                        ) : (
                                            <div 
                                                className="aspect-square flex items-center justify-center bg-slate-100 dark:bg-slate-700 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                                                onClick={() => openImageModal(img)}
                                            >
                                                <span className="text-4xl">{getCategoryIcon(img.category)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            ) : (
                // Contact Sheet View - Image Packs
                <div className="space-y-6">
                    {imageGroups.length === 0 ? (
                        <div className={`text-center py-12 text-lg ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                            No image packs found (need 3+ images in same directory)
                        </div>
                    ) : (
                        imageGroups.map((group, idx) => (
                            <div key={`${group.dirPath}-${idx}`} className={`p-6 rounded-2xl ${
                                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-50'
                            }`}>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className={`text-lg font-semibold ${
                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                    }`}>
                                        {group.dirPath.split('/').pop()} ({group.images.length} images)
                                    </h3>
                                    <button
                                        onClick={() => openContactSheet(group.images)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            theme === 'dark'
                                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                : 'bg-blue-500 text-white hover:bg-blue-600'
                                        }`}
                                    >
                                        View Contact Sheet
                                    </button>
                                </div>
                                <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                    {group.images.slice(0, 8).map((img, imgIdx) => (
                                        <div
                                            key={`${img.path}-${imgIdx}`}
                                            className="aspect-square bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                                            onClick={() => openImageModal(img)}
                                        >
                                            <ImagePreview 
                                                img={img} 
                                                size="card" 
                                                onClick={() => openImageModal(img)}
                                                loadImage={loadImage}
                                                getImagePreview={getImagePreview}
                                                isImageLoading={isImageLoading}
                                                getImageInfo={getImageInfo}
                                            />
                                        </div>
                                    ))}
                                    {group.images.length > 8 && (
                                        <div className="aspect-square bg-slate-300 dark:bg-slate-600 rounded-lg flex items-center justify-center text-sm font-medium text-slate-600 dark:text-slate-300">
                                            +{group.images.length - 8} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
                )}

                {/* Pagination Controls */}
                <PaginationControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    theme={theme}
                />

                {/* Full-screen Image Modal */}
            {isModalOpen && selectedImage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={closeImageModal}>
                    <div className="relative bg-white rounded-lg shadow-2xl max-w-6xl max-h-[95vh] p-6" onClick={(e) => e.stopPropagation()}>
                        {/* Close button */}
                        <button
                            onClick={closeImageModal}
                            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        
                            {/* Image - Initially fits in modal, click to open full size */}
                            <div className="relative max-h-[80vh] overflow-auto">
                                {(() => {
                                    const imageUrl = getImagePreview(selectedImage.path);
                                    const isLoading = isImageLoading(selectedImage.path);
                                    const imageInfo = getImageInfo(selectedImage.path, selectedImage.category);

                                    if (isLoading) {
                                        return (
                                            <div className="w-full h-96 bg-slate-100 rounded-lg flex items-center justify-center">
                                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                            </div>
                                        );
                                    }

                                    if (imageUrl && imageInfo.isImage) {
                                        return (
                                            <img
                                                src={imageUrl}
                                                alt={selectedImage.path.split('/').pop()}
                                                className="max-w-full max-h-[80vh] w-auto h-auto object-contain cursor-pointer hover:opacity-90 transition-opacity"
                                                onClick={() => {
                                                    // Open the actual file in a new browser window
                                                    const fileUrl = `http://localhost:3001/gaming/${selectedImage.path}`;
                                                    window.open(fileUrl, '_blank');
                                                }}
                                                title="Click to open full size in new window"
                                            />
                                        );
                                    }

                                    if (imageInfo.isZipContent) {
                                        return (
                                            <div className="w-full h-96 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center shadow-lg">
                                                <div className="text-center">
                                                    <div className="text-6xl mb-4">📦</div>
                                                    <div className="text-lg text-amber-700 dark:text-amber-300 font-medium">ZIP Content</div>
                                                    <div className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                                                        This image is inside a ZIP archive
                                                    </div>
                                                    <div className="text-xs text-amber-500 dark:text-amber-500 mt-1">
                                                        {imageInfo.displayPath}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div className="w-full h-96 bg-slate-100 rounded-lg flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="text-6xl mb-4">{getCategoryIcon(selectedImage.category)}</div>
                                                <div className="text-lg text-slate-600">Image could not be loaded</div>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        
                        {/* Image info */}
                        <div className="mt-4 text-center text-slate-700">
                            <div className="text-xl font-bold">
                                {selectedImage.path.split('/').pop()?.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')}
                            </div>
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold">{selectedImage.game}</span> by {selectedImage.publisher}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">{selectedImage.path}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Sheet Modal */}
            {isContactSheetOpen && (
                <ContactSheet
                    images={contactSheetImages}
                    onImageClick={openImageModal}
                    onClose={closeContactSheet}
                    loadImage={loadImage}
                    getImagePreview={getImagePreview}
                    isImageLoading={isImageLoading}
                    getImageInfo={getImageInfo}
                />
            )}
        </div>
    );
}