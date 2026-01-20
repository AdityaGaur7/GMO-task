import { useState, useCallback, useEffect, useRef } from 'react';
import type { Artwork } from './useArtworks';

export const useRowSelection = (
    currentArtworks: Artwork[]
) => {
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [selectionPendingCount, setSelectionPendingCount] = useState<number>(0);

    // Ref to track which data chunk we have already "consumed" for pending selection
    // to avoid double-counting when effect re-runs or when initiating custom selection
    const lastProcessedArtworks = useRef<Artwork[] | null>(null);

    // Helpers
    const selectAllOnPage = useCallback(() => {
        const newSelected = new Set(selectedIds);
        currentArtworks.forEach(art => newSelected.add(art.id));
        setSelectedIds(newSelected);
    }, [currentArtworks, selectedIds]);

    const deselectAllOnPage = useCallback(() => {
        const newSelected = new Set(selectedIds);
        currentArtworks.forEach(art => newSelected.delete(art.id));
        setSelectedIds(newSelected);
    }, [currentArtworks, selectedIds]);

    const toggleRow = useCallback((id: number) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
            return newSet;
        });
    }, []);

    // Custom Selection Logic
    const handleCustomSelect = useCallback((count: number) => {
        if (count <= 0) return;

        // 1. Mark current page as processed so Effect doesn't re-run for it immediately
        lastProcessedArtworks.current = currentArtworks;

        let remaining = count;
        const newSelected = new Set(selectedIds);

        // Select from current page
        for (const art of currentArtworks) {
            if (remaining > 0) {
                if (!newSelected.has(art.id)) {
                    newSelected.add(art.id);
                }
                // We count this row as "handling" one unit of the request
                remaining--;
            } else {
                break;
            }
        }

        setSelectedIds(newSelected);
        setSelectionPendingCount(remaining);
    }, [currentArtworks, selectedIds]);

    // Progressive Selection Effect
    useEffect(() => {
        // Only run if we have pending selection AND we have new data that we haven't processed yet
        if (selectionPendingCount > 0 && currentArtworks.length > 0 && currentArtworks !== lastProcessedArtworks.current) {

            lastProcessedArtworks.current = currentArtworks; // Mark as processed

            let remaining = selectionPendingCount;
            const newSelected = new Set(selectedIds); // Note: we need access to latest selectedIds. 
            // In a real effect, we'd need to be careful. 
            // Ideally we'd use a functional state update, but we need to know IF we updated to decrement 'remaining'.

            // To solve the stale closure of 'selectedIds' without adding it to deps (which triggers loops),
            // we can use a ref for selectedIds OR accept that we only add "new" ones from this page.
            // Actually, we can just use the functional update pattern if we are careful, 
            // but we need to update TWO states.

            // Simplified approach: calculated 'newSelected' based on current 'selectedIds' (from closure).
            // We adding 'selectedIds' to deps is okay IF we guard with 'lastProcessedArtworks'.

            let modifications = false;

            for (const art of currentArtworks) {
                if (remaining > 0) {
                    if (!newSelected.has(art.id)) {
                        newSelected.add(art.id);
                        modifications = true;
                    }
                    remaining--;
                } else {
                    break;
                }
            }

            if (modifications || remaining !== selectionPendingCount) {
                setSelectedIds(newSelected);
                setSelectionPendingCount(remaining);
            }
        }
    }, [currentArtworks, selectionPendingCount, selectedIds]);

    return {
        selectedIds,
        toggleRow,
        selectAllOnPage,
        deselectAllOnPage,
        handleCustomSelect,
        selectionPendingCount
    };
};
