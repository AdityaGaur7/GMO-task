import React, { useState } from 'react';
import { DataTable, type DataTablePageEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Skeleton } from 'primereact/skeleton';
import { useArtworks } from '../hooks/useArtworks';
import { useRowSelection } from '../hooks/useRowSelection';
import { SelectionOverlay } from './SelectionOverlay';

export const ArtworksTable: React.FC = () => {
    // API State
    const [page, setPage] = useState<number>(1);
    const { artworks, loading, totalRecords, error } = useArtworks(page);

    // Selection Logic
    // API default size is usually 12
    const ROWS_PER_PAGE = 12;

    // We pass `artworks` to `useRowSelection`. 
    // It detects changes and applies pending selections if needed.
    const {
        selectedIds,
        toggleRow,
        selectAllOnPage,
        deselectAllOnPage,
        handleCustomSelect,
        selectionPendingCount
    } = useRowSelection(artworks);

    // --- RENDER HELPERS ---

    const onPageChange = (event: DataTablePageEvent) => {
        // PrimeReact uses 0-based first index. 
        // page = event.page + 1
        if (event.page !== undefined) {
            setPage(event.page + 1);
        }
    };

    // Row selection header (Select All on Page)
    // Determine if all current rows are selected
    const allSelectedOnPage = artworks.length > 0 && artworks.every(art => selectedIds.has(art.id));

    const onHeaderCheckboxChange = () => {
        if (allSelectedOnPage) {
            deselectAllOnPage();
        } else {
            selectAllOnPage();
        }
    };

    // Row Checkbox Template
    const rowSelectionTemplate = (rowData: any) => {
        const isSelected = selectedIds.has(rowData.id);
        return (
            <div onClick={(e) => e.stopPropagation()}>
                <Checkbox
                    checked={isSelected}
                    onChange={() => toggleRow(rowData.id)}
                />
            </div>
        );
    };

    // Header Checkbox Template
    const headerSelectionTemplate = () => {
        return (
            <div className="flex align-items-center">
                <Checkbox
                    checked={allSelectedOnPage}
                    onChange={onHeaderCheckboxChange}
                />
                {/* Insert Overlay here for Custom Selection */}
                <SelectionOverlay onSelectFn={handleCustomSelect} />
            </div>
        );
    }

    if (error) {
        return <div className="p-4 text-red-500">Error: {error}</div>;
    }

    return (
        <div className="card">
            {/* Pending Status Indicator */}
            {selectionPendingCount > 0 && (
                <div className="pending-banner">
                    <i className="pi pi-sync pi-spin" style={{ fontSize: '1.2rem' }}></i>
                    <span>
                        Selection in progress... <strong>{selectionPendingCount}</strong> more items to select.
                    </span>
                </div>
            )}
            <div className="mt-3 text-sm text-gray-500 pl-2">
                {selectedIds.size} rows selected total.
            </div>
            <DataTable
                value={loading ? Array.from({ length: 12 }, (_, i) => ({ id: i } as any)) : artworks}
                lazy
                paginator
                first={(page - 1) * ROWS_PER_PAGE}
                rows={ROWS_PER_PAGE}
                totalRecords={totalRecords}
                onPage={onPageChange}
                loading={loading}
                dataKey="id"
                tableStyle={{ minWidth: '50rem' }}
            >
                {/* Custom Selection Column */}
                <Column
                    headerStyle={{ width: '3rem' }}
                    body={rowSelectionTemplate}
                    header={headerSelectionTemplate}
                />

                <Column
                    field="title"
                    header="Title"
                    sortable
                    style={{ minWidth: '14rem' }}
                    body={(data) => loading ? <Skeleton /> : data.title}
                />
                <Column
                    field="place_of_origin"
                    header="Place of Origin"
                    sortable
                    body={(data) => loading ? <Skeleton width="60%" /> : data.place_of_origin}
                />
                <Column
                    field="artist_display"
                    header="Artist"
                    sortable
                    body={(data) => loading ? <Skeleton width="80%" /> : <span style={{ fontWeight: 600, color: '#f43f5e' }}>{data.artist_display?.split('\n')[0]}</span>}
                />
                <Column
                    field="inscriptions"
                    header="Inscriptions"
                    style={{ maxWidth: '15rem' }}
                    body={(data) => loading ? <Skeleton /> : (
                        <span
                            title={data.inscriptions || ''}
                            style={{
                                display: 'block',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                opacity: 0.8
                            }}
                        >
                            {data.inscriptions || '—'}
                        </span>
                    )}
                />
                <Column
                    field="date_start"
                    header="Start"
                    sortable
                    body={(data) => loading ? <Skeleton width="40%" /> : data.date_start}
                />
                <Column
                    field="date_end"
                    header="End"
                    sortable
                    body={(data) => loading ? <Skeleton width="40%" /> : data.date_end}
                />
            </DataTable>


        </div>
    );
};
