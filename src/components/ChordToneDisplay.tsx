import React from 'react';

export interface ScaleNoteDisplayData {
    absoluteNote: string;
    keyRelative: string;
    color: string;
    chord1Relative?: string;
    chord2Relative?: string;
}

interface ChordToneDisplayProps {
    data: ScaleNoteDisplayData[];
}

const degreeToDisplay: {[key: string]: string} = {
    "1": "Root", "b2": "b2", "2": "2nd", "b3": "b3", "3": "3rd",
    "4": "4th", "b5": "b5", "5": "5th", "#5": "#5", "6": "6th",
    "b7": "b7", "7": "7th"
};

const InfoRow: React.FC<{ label: string, value?: string }> = ({ label, value }) => {
    if (!value) return null;
    return (
        <div className="text-xs md:text-sm">
            <span className="font-semibold text-gray-600">{label}: </span>
            <span className="font-bold text-gray-800">{degreeToDisplay[value] || value}</span>
        </div>
    );
};

const ChordToneDisplay: React.FC<ChordToneDisplayProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return null;
    }

    return (
        <div className="mt-4 grid grid-cols-4 md:grid-cols-7 gap-2">
            {data.map((noteData, index) => (
                <div key={index} className="rounded-lg shadow-md text-center p-2" style={{ backgroundColor: noteData.color }}>
                    <div className="text-2xl md:text-3xl font-bold text-gray-900">
                        {noteData.absoluteNote}
                    </div>
                    <div className="mt-2 space-y-1">
                        <InfoRow label="Key" value={noteData.keyRelative} />
                        <InfoRow label="Chord 1" value={noteData.chord1Relative} />
                        <InfoRow label="Chord 2" value={noteData.chord2Relative} />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChordToneDisplay;
