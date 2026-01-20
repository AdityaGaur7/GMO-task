import React, { useState, useRef } from 'react';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';

interface SelectionOverlayProps {
    onSelectFn: (count: number) => void;
}

export const SelectionOverlay: React.FC<SelectionOverlayProps> = ({ onSelectFn }) => {
    const [value, setValue] = useState<string>('');
    const op = useRef<OverlayPanel>(null);

    const handleSubmit = () => {
        const count = parseInt(value, 10);
        if (!isNaN(count) && count > 0) {
            onSelectFn(count);
            op.current?.hide();
            setValue('');
        }
    };

    return (
        <div className="card flex justify-content-center" style={{ display: 'inline-block', marginBottom: 0, padding: 0, border: 'none', boxShadow: 'none', background: 'transparent' }}>
            <Button
                type="button"
                icon="pi pi-chevron-down"
                label="Select Rows"
                onClick={(e) => op.current?.toggle(e)}
                className="p-button-outlined p-button-secondary"
                style={{ marginLeft: '1rem' }}
            />

            <OverlayPanel ref={op} showCloseIcon>
                <div className="flex flex-column gap-3 w-25rem">
                    <div>
                        <span className="font-medium text-900 block mb-2">Custom Selection</span>
                        <div className="flex align-items-center">
                            <input
                                type="number"
                                min="1"
                                className="custom-selection-input"
                                placeholder="Count..."
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            />
                            <button
                                className="custom-selection-btn"
                                onClick={handleSubmit}
                            >
                                Submit
                            </button>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                            Selects rows across pages progressively.
                        </p>
                    </div>
                </div>
            </OverlayPanel>
        </div>
    );
};
