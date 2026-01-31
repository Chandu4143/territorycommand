import { useState } from 'react';
import { X, Store, Building2, Factory, Home, Mic, Camera, Check, XCircle, Clock } from 'lucide-react';
import { useVisitStore } from '../../stores/visitStore';
import { useSessionStore } from '../../stores/sessionStore';
import { useTerritoryStore } from '../../stores/territoryStore';
import type { VisitType, VisitStatus } from '../../types';
import { findMicroZoneForPoint } from '../../utils/microzones';

interface VisitQuickAddProps {
    onClose: () => void;
}

const visitTypes: { type: VisitType; icon: typeof Store; label: string }[] = [
    { type: 'shop', icon: Store, label: 'Shop' },
    { type: 'corporate', icon: Building2, label: 'Corporate' },
    { type: 'industry', icon: Factory, label: 'Industry' },
    { type: 'residence', icon: Home, label: 'Residence' },
];

const visitStatuses: { status: VisitStatus; icon: typeof Check; label: string; color: string }[] = [
    { status: 'interested', icon: Check, label: 'Interested', color: 'var(--color-complete)' },
    { status: 'not_interested', icon: XCircle, label: 'Not Interested', color: 'var(--color-unvisited)' },
    { status: 'followup', icon: Clock, label: 'Follow-up', color: 'var(--color-partial)' },
];

const commonTags = ['high-potential', 'demo-done', 'decision-maker', 'gatekeeper', 'callback'];

export default function VisitQuickAdd({ onClose }: VisitQuickAddProps) {
    const [type, setType] = useState<VisitType>('shop');
    const [status, setStatus] = useState<VisitStatus>('interested');
    const [name, setName] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { addVisit } = useVisitStore();
    const { currentLocation } = useSessionStore();
    const { activeTerritoryId, microzones } = useTerritoryStore();

    const handleSubmit = async () => {
        if (!currentLocation || !activeTerritoryId) return;

        setIsSubmitting(true);

        // Find which microzone this visit is in
        const microzone = findMicroZoneForPoint(
            [currentLocation.lat, currentLocation.lng],
            microzones
        );

        try {
            await addVisit({
                territoryId: activeTerritoryId,
                microzoneId: microzone?.id,
                lat: currentLocation.lat,
                lng: currentLocation.lng,
                type,
                status,
                name: name.trim() || undefined,
                notes: notes.trim() || undefined,
                tags: selectedTags,
            });

            // Haptic feedback for success
            if (navigator.vibrate) {
                navigator.vibrate([50, 30, 50]);
            }

            onClose();
        } catch (error) {
            console.error('Failed to add visit:', error);
            setIsSubmitting(false);
        }
    };

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Quick Add Visit</h2>
                    <button className="modal-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                {/* Location Info */}
                {currentLocation && (
                    <div style={{
                        marginBottom: '16px',
                        padding: '8px 12px',
                        background: 'var(--color-bg)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.875rem',
                        color: 'var(--color-text-secondary)'
                    }}>
                        📍 {currentLocation.lat.toFixed(5)}, {currentLocation.lng.toFixed(5)}
                    </div>
                )}

                {/* Visit Type */}
                <div className="form-group">
                    <label className="form-label">Type</label>
                    <div className="quick-select">
                        {visitTypes.map(({ type: t, icon: Icon, label }) => (
                            <button
                                key={t}
                                type="button"
                                className={`quick-select-btn ${type === t ? 'selected' : ''}`}
                                onClick={() => setType(t)}
                            >
                                <Icon size={20} />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quick Result */}
                <div className="form-group">
                    <label className="form-label">Result</label>
                    <div className="quick-select">
                        {visitStatuses.map(({ status: s, icon: Icon, label, color }) => (
                            <button
                                key={s}
                                type="button"
                                className={`quick-select-btn ${status === s ? 'selected' : ''}`}
                                onClick={() => setStatus(s)}
                                style={status === s ? { borderColor: color, color } : {}}
                            >
                                <Icon size={20} />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Name (optional) */}
                <div className="form-group">
                    <label className="form-label">Name (optional)</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Business or contact name..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                {/* Notes */}
                <div className="form-group">
                    <label className="form-label">Notes</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <textarea
                            className="form-input"
                            placeholder="Add notes..."
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            style={{ resize: 'none', flex: 1 }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                title="Voice note (coming soon)"
                                disabled
                            >
                                <Mic size={20} />
                            </button>
                            <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                title="Take photo (coming soon)"
                                disabled
                            >
                                <Camera size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tags */}
                <div className="form-group">
                    <label className="form-label">Tags</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {commonTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                className={`quick-select-btn ${selectedTags.includes(tag) ? 'selected' : ''}`}
                                onClick={() => toggleTag(tag)}
                                style={{ flex: 'none', minWidth: 'auto', padding: '6px 12px' }}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <button
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={isSubmitting || !currentLocation}
                    style={{ width: '100%', padding: '14px', marginTop: '8px' }}
                >
                    {isSubmitting ? 'Saving...' : 'Log Visit ✓'}
                </button>
            </div>
        </div>
    );
}
