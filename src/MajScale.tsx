import React, { useState, useEffect } from "react";
import GuitarFretboard from "./components/GuitarFretboard";
import ChordToneDisplay, { ScaleNoteDisplayData } from "./components/ChordToneDisplay";
import { getScaleNotes, Note } from "./utils/musicTheory";

const seventhChords = {
  I_Maj7: "IMaj7", II_m7: "IIm7", III_m7: "IIIm7", IV_Maj7: "IVMaj7",
  V_7: "V7", VI_m7: "VIm7", VII_m7b5: "VIIm7b5",
};

const triadChords = {
  I_Maj: "IMaj", II_m: "IIm", III_m: "IIIm", IV_Maj: "IVMaj",
  V_Maj: "V", VI_m: "VIm", VII_dim: "VIIdim",
};

const allNotes = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const intervalMap: {[key:number]: string} = {0: "1", 1: "b2", 2: "2", 3: "b3", 4: "3", 5: "4", 6: "b5", 7: "5", 8: "#5", 9: "6", 10: "b7", 11: "7"};

export default function MajScale() {
  const [root, setRoot] = useState(() => localStorage.getItem("majScaleRoot") || "C");
  const [chordMode, setChordMode] = useState<'triads' | 'sevenths'>(() => (localStorage.getItem("majScaleChordMode") as 'triads' | 'sevenths') || "sevenths");
  const [chord, setChord] = useState(() => localStorage.getItem("majScaleChord") || (chordMode === 'sevenths' ? "I_Maj7" : "I_Maj"));
  const [chordToneData, setChordToneData] = useState<ScaleNoteDisplayData[]>([]);

  // Save to local storage
  useEffect(() => { localStorage.setItem("majScaleRoot", root); }, [root]);
  useEffect(() => { localStorage.setItem("majScaleChord", chord); }, [chord]);
  useEffect(() => { localStorage.setItem("majScaleChordMode", chordMode); }, [chordMode]);

  // Adjust chord selection when mode changes
  useEffect(() => {
    const currentChords = chordMode === 'sevenths' ? seventhChords : triadChords;
    if (!Object.keys(currentChords).includes(chord)) {
      setChord(Object.keys(currentChords)[0]);
    }
  }, [chordMode, chord]);

  // Calculate Chord Tone Data for the display
  useEffect(() => {
    const scaleNotesWithIntervals = getScaleNotes(root, "ionian");
    const diatonicSeventhChords: { [key: string]: string[] } = {
        I_Maj7: ["1P", "3M", "5P", "7M"], II_m7: ["2M", "4P", "6M", "1P"], III_m7: ["3M", "5P", "7M", "2M"],
        IV_Maj7: ["4P", "6M", "1P", "3M"], V_7: ["5P", "7M", "2M", "4P"], VI_m7: ["6M", "1P", "3M", "5P"], VII_m7b5: ["7M", "2M", "4P", "6M"],
    };
    const diatonicTriads: { [key: string]: string[] } = {
        I_Maj: ["1P", "3M", "5P"], II_m: ["2M", "4P", "6M"], III_m: ["3M", "5P", "7M"], IV_Maj: ["4P", "6M", "1P"],
        V_Maj: ["5P", "7M", "2M"], VI_m: ["6M", "1P", "3M"], VII_dim: ["7M", "2M", "4P"],
    };
    
    const chordKeyRelativeIntervals = chordMode === 'sevenths' ? (diatonicSeventhChords[chord] || []) : (diatonicTriads[chord] || []);
    const chordNotes = chordKeyRelativeIntervals.map(interval => scaleNotesWithIntervals.find((n: Note) => n.interval === interval)?.note || '').filter(Boolean);
    
    const chordRootNote = scaleNotesWithIntervals.find((n: Note) => n.interval === chordKeyRelativeIntervals[0])?.note;
    let chordRelativeDegrees: { [note: string]: string } = {};
    if(chordRootNote) {
        const chordRootIndex = allNotes.indexOf(chordRootNote);
        chordNotes.forEach(note => {
            const noteIndex = allNotes.indexOf(note);
            const diff = (noteIndex - chordRootIndex + 12) % 12;
            chordRelativeDegrees[note] = intervalMap[diff] || '';
        });
    }

    const data = scaleNotesWithIntervals.map((scaleNote, i) => {
        const isChordTone = chordNotes.includes(scaleNote.note);
        const isChordRoot = isChordTone && chordRootNote === scaleNote.note;
        
        return {
            absoluteNote: scaleNote.note,
            keyRelative: scaleNote.interval,
            chord1Relative: isChordTone ? chordRelativeDegrees[scaleNote.note] : undefined,
            color: isChordRoot ? 'orange' : (isChordTone ? 'skyblue' : '#f3f4f6'), // light gray for non-chord tones
        };
    });
    setChordToneData(data);

  }, [root, chord, chordMode]);


  const handleRootChange = (event: React.ChangeEvent<HTMLSelectElement>) => setRoot(event.target.value);
  const handleChordChange = (event: React.ChangeEvent<HTMLSelectElement>) => setChord(event.target.value);
  const handleChordModeChange = (event: React.ChangeEvent<HTMLSelectElement>) => setChordMode(event.target.value as 'triads' | 'sevenths');

  const chordOptions = chordMode === 'sevenths' ? seventhChords : triadChords;

  return (
    <>
      <div className="flex justify-center items-center mt-4 flex-wrap">
        <label className="mr-2">Root:</label>
        <select value={root} onChange={handleRootChange} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none mb-2 md:mb-0">
          <option value="C">C</option><option value="Db">Db/C#</option><option value="D">D</option><option value="Eb">Eb/D#</option><option value="E">E</option><option value="F">F</option><option value="Gb">Gb/F#</option><option value="G">G</option><option value="Ab">Ab/G#</option><option value="A">A</option><option value="Bb">Bb/A#</option><option value="B">B</option>
        </select>

        <label className="mx-2">Voicing:</label>
        <select value={chordMode} onChange={handleChordModeChange} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none mb-2 md:mb-0">
          <option value="sevenths">7th Chords</option><option value="triads">Triads</option>
        </select>

        <label className="mx-2">Chord:</label>
        <select value={chord} onChange={handleChordChange} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none mb-2 md:mb-0">
          {Object.entries(chordOptions).map(([value, label]) => (<option key={value} value={value}>{label}</option>))}
        </select>
      </div>
      <div className="text-center mt-4">
        <span>{chord.replace(/_/g, "")} of {root} Major Scale</span>
      </div>
      <GuitarFretboard
        scaleRoot={root}
        scaleType="ionian"
        chord1={{ root: root, type: chord }}
        displayMode={"noteAndDegree"}
        isDiatonic={true}
        chordMode={chordMode}
      />
      <ChordToneDisplay data={chordToneData} />
    </>
  );
}