import { useState } from 'react';
import { X, Check } from 'lucide-react';

interface TerritorySaveModalProps {
    onSave: (name: string) => void;
    onCancel: () => void;
}

export default function TerritorySaveModal({ onSave, onCancel }: TerritorySaveModalProps) {
    const [name, setName] = useState('');

    const handleSave = () => {
        if (name.trim()) {
            onSave(name.trim());
        }
    };

    return (
        <div className="modal-overlay" style={{ zIndex: 1000 }}>
            <div className="modal-content" style={{ padding: '24px' }}>
                <div className="modal-header">
                    <h2 className="modal-title">Name Your Territory</h2>
                    <button className="modal-close" onClick={onCancel}>
                        <X size={24} />
                    </button>
                </div>

                <div className="form-group" style={{ marginTop: '16px' }}>
                    <label className="form-label">Territory Name</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g., Downtown Core, Ward 12..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                    />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                    <button className="btn btn-ghost" onClick={onCancel} style={{ flex: 1 }}>
                        Cancel
                    </button>
                    <button 
                        className="btn btn-primary" 
                        onClick={handleSave} 
                        disabled={!name.trim()}
                        style={{ flex: 2 }}
                    >
                        <Check size={20} />
                        Create Territory
                    </button>
                </div>
            </div>
        </div>
    );
}
