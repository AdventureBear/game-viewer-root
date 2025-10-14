// Game reference used in discovery filters
export interface GameReference {
    publisher: string;
    game: string;
    pdf_count: number;
    total_pages: number;
    image_count: number;
    vtt_file_count: number;
    archive_count: number;
    genres: string[];
    moods: string[];
    battle_ready: boolean;
    vtt_ready: boolean;
}

// Raw crawler output structure
export interface GameCatalog {
    scan_info: {
        root: string;
        scan_time: string;
        stats: {
            publishers: number;
            games: number;
            total_pdfs: number;
            total_images: number;
            total_archives: number;
            total_vtt_files: number;
            duplicate_groups: number;
            redundant_archives: number;
        };
    };
    game_library: {
        [publisher: string]: {
            [gameName: string]: {
                summary: {
                    pdf_count: number;
                    total_pages: number;
                    image_count: number;
                    vtt_file_count: number;
                    archive_count: number;
                    genres: string[];
                    moods: string[];
                    battle_ready: boolean;
                    vtt_ready: boolean;
                };
                pdfs: Array<{
                    rel_path: string;
                    filename: string;
                    title: string;
                    author?: string;
                    pages?: number;
                    size_human: string;
                    sample_text?: string;
                    preview_text?: string;
                    genres: string[];
                    moods: string[];
                }>;
                images: {
                    [category: string]: {
                        count: number;
                        items: Array<{
                            rel_path: string;
                            filename: string;
                            size_human: string;
                        }>;
                    } | Array<{
                        rel_path: string;
                        filename: string;
                        size_human: string;
                    }>;
                };
                vtt_files?: Array<{
                    rel_path: string;
                    filename: string;
                    size_human: string;
                }>;
                archives?: Array<{
                    rel_path: string;
                    filename: string;
                    size_human: string;
                    contents: string[];
                }>;
            };
        };
    };
    discovery: {
        by_genre: {
            [genre: string]: GameReference[];
        };
        by_mood: {
            [mood: string]: GameReference[];
        };
        by_page_count: {
            quick: GameReference[];
            medium: GameReference[];
            long: GameReference[];
        };
        battle_ready: GameReference[];
        vtt_ready: GameReference[];
        complete_systems: GameReference[];
        forgotten_gems: GameReference[];
    };
    organizational_tasks: OrganizationalTasks;
}

export interface OrganizationalTasks {
    duplicates: {
        pdf_duplicates: Array<{
            title: string;
            count: number;
            wasted_space: string;
            files: Array<{
                rel_path: string;
                size_human: string;
            }>;
            suggestion: string;
        }>;
        total_wasted_space: string;
    };
    redundant_archives: Array<{
        rel_path: string;
        size_human: string;
        extraction_ratio: string;
        suggestion: string;
    }>;
    extracted_vs_archived: {
        note: string;
        archives_section: Array<{
            rel_path: string;
            contents: string[];
        }>;
    };
}

// Flattened game for UI display
export interface FlatGame {
    game: string;
    publisher: string;
    genres: string[];
    moods: string[];
    pdf_count: number;
    total_pages: number;
    image_count: number;
    vtt_file_count: number;
    archive_count: number;
    battle_ready: boolean;
    vtt_ready: boolean;
    images: Array<{
        path: string;
        category: string;
        size: string;
    }>;
    pdfs: Array<{
        rel_path: string;
        filename: string;
        title: string;
        author?: string;
        pages?: number;
        size_human: string;
        sample_text?: string;
        preview_text?: string;
    }>;
}
