import { useState, useEffect } from 'react';

export interface Artwork {
    id: number;
    title: string;
    place_of_origin: string;
    artist_display: string;
    inscriptions: string | null;
    date_start: number;
    date_end: number;
}

interface Pagination {
    total: number;
    limit: number;
    offset: number;
    total_pages: number;
    current_page: number;
}

// Response interface based on Art Institute API
interface ApiResponse {
    pagination: Pagination;
    data: Artwork[];
}

export const useArtworks = (page: number) => {
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchArtworks = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch specific fields to optimize payload
                const fields = 'id,title,place_of_origin,artist_display,inscriptions,date_start,date_end';
                const response = await fetch(`https://api.artic.edu/api/v1/artworks?page=${page}&fields=${fields}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch data');
                }

                const data: ApiResponse = await response.json();
                setArtworks(data.data);
                setTotalRecords(data.pagination.total);
            } catch (err) {
                console.error("Error fetching artworks:", err);
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        fetchArtworks();
    }, [page]);

    return { artworks, loading, totalRecords, error };
};
