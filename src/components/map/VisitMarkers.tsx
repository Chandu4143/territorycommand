import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useVisitStore } from '../../stores/visitStore';

// Custom visit marker icon
const createVisitIcon = (status: string) => {
    const colors = {
        interested: '#10B981',
        not_interested: '#EF4444',
        followup: '#F59E0B',
    };

    const color = colors[status as keyof typeof colors] || '#6366F1';

    return L.divIcon({
        className: 'visit-marker',
        html: `
      <div style="
        width: 24px;
        height: 24px;
        background: ${color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="white" stroke="none">
          ${status === 'interested'
                ? '<path d="M20 6L9 17l-5-5"/>'
                : status === 'followup'
                    ? '<circle cx="12" cy="12" r="10"/>'
                    : '<path d="M18 6L6 18M6 6l12 12"/>'}
        </svg>
      </div>
    `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12],
    });
};

const typeLabels = {
    shop: '🏪 Shop',
    corporate: '🏢 Corporate',
    industry: '🏭 Industry',
    residence: '🏠 Residence',
};

const statusLabels = {
    interested: 'Interested',
    not_interested: 'Not Interested',
    followup: 'Follow-up',
};

export default function VisitMarkers() {
    const { visits } = useVisitStore();

    if (visits.length === 0) {
        return null;
    }

    return (
        <>
            {visits.map((visit) => (
                <Marker
                    key={visit.id}
                    position={[visit.lat, visit.lng]}
                    icon={createVisitIcon(visit.status)}
                >
                    <Popup>
                        <div style={{ minWidth: 150 }}>
                            <div style={{ fontWeight: 600, marginBottom: 4 }}>
                                {visit.name || 'Unnamed Visit'}
                            </div>
                            <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
                                {typeLabels[visit.type]} • {statusLabels[visit.status]}
                            </div>
                            {visit.notes && (
                                <div style={{ fontSize: 12, marginBottom: 8 }}>
                                    {visit.notes}
                                </div>
                            )}
                            <div style={{ fontSize: 11, color: '#999' }}>
                                {visit.timestamp.toLocaleString()}
                            </div>
                            {visit.tags.length > 0 && (
                                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                    {visit.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            style={{
                                                padding: '2px 8px',
                                                background: 'rgba(99, 102, 241, 0.2)',
                                                borderRadius: 12,
                                                fontSize: 10,
                                                color: '#6366F1',
                                            }}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Popup>
                </Marker>
            ))}
        </>
    );
}
