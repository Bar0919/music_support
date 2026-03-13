export interface Note {
    note: string;
    interval: string;
}

const allNotes = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const scalePatterns: { [key: string]: { steps: number[], intervals: string[] } } = {
    ionian: { steps: [0, 2, 4, 5, 7, 9, 11], intervals: ["1P", "2M", "3M", "4P", "5P", "6M", "7M"] },
    dorian: { steps: [0, 2, 3, 5, 7, 9, 10], intervals: ["1P", "2M", "3m", "4P", "5P", "6M", "7m"] },
    phrygian: { steps: [0, 1, 3, 5, 7, 8, 10], intervals: ["1P", "2m", "3m", "4P", "5P", "6m", "7m"] },
    lydian: { steps: [0, 2, 4, 6, 7, 9, 11], intervals: ["1P", "2M", "3M", "4A", "5P", "6M", "7M"] },
    mixolydian: { steps: [0, 2, 4, 5, 7, 9, 10], intervals: ["1P", "2M", "3M", "4P", "5P", "6M", "7m"] },
    aeolian: { steps: [0, 2, 3, 5, 7, 8, 10], intervals: ["1P", "2M", "3m", "4P", "5P", "6m", "7m"] },
    locrian: { steps: [0, 1, 3, 5, 6, 8, 10], intervals: ["1P", "2m", "3m", "4P", "5d", "6m", "7m"] },
    harmonicMinor: { steps: [0, 2, 3, 5, 7, 8, 11], intervals: ["1P", "2M", "3m", "4P", "5P", "6m", "7M"] },
    melodicMinor: { steps: [0, 2, 3, 5, 7, 9, 11], intervals: ["1P", "2M", "3m", "4P", "5P", "6M", "7M"] },
    majorPentatonic: { steps: [0, 2, 4, 7, 9], intervals: ["1P", "2M", "3M", "5P", "6M"] },
    minorPentatonic: { steps: [0, 3, 5, 7, 10], intervals: ["1P", "3m", "4P", "5P", "7m"] },
    wholeTone: { steps: [0, 2, 4, 6, 8, 10], intervals: ["1P", "2M", "3M", "4A", "5A", "7m"] },
    diminishedWH: { steps: [0, 2, 3, 5, 6, 8, 9, 11], intervals: ["1P", "2M", "3m", "4P", "5d", "6m", "6M", "7M"] },
    diminishedHW: { steps: [0, 1, 3, 4, 6, 7, 9, 10], intervals: ["1P", "2m", "3m", "3M", "5d", "5P", "6M", "7m"] },
};

export const getScaleNotes = (root: string, type: string): Note[] => {
    const rootIndex = allNotes.indexOf(root);
    const pattern = scalePatterns[type];
    if (!pattern || rootIndex === -1) return [];

    return pattern.steps.map((step, index) => ({
        note: allNotes[(rootIndex + step) % 12],
        interval: pattern.intervals[index],
    }));
};
