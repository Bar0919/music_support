import React, { useEffect, useState } from "react";
import Accordion from "./components/Accordion";
import GuitarFretboard from "./components/GuitarFretboard";
import ChordToneDisplay, { ScaleNoteDisplayData } from "./components/ChordToneDisplay";
import { getScaleNotes, Note } from "./utils/musicTheory";

const seventhChordTypes = { Maj7: "Maj7", "7": "7", m7: "m7", m7b5: "m7b5" };
const triadChordTypes = { Maj: "Maj", m: "m", dim: "dim" };
const allNotes = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const intervalMap: {[key:number]: string} = {0: "1", 1: "b2", 2: "2", 3: "b3", 4: "3", 5: "4", 6: "b5", 7: "5", 8: "#5", 9: "6", 10: "b7", 11: "7"};

const getChordNotes = (root: string, type: string, mode: 'triads' | 'sevenths') => {
    const seventhIntervals: { [key: string]: number[] } = { Maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], "7": [0, 4, 7, 10], m7b5: [0, 3, 6, 10] };
    const triadIntervals: { [key: string]: number[] } = { Maj: [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6] };
    const intervals = mode === 'sevenths' ? seventhIntervals[type] : triadIntervals[type];
    if (!intervals) return { notes: [], halfsteps: [] };
    const rootIndex = allNotes.indexOf(root);
    if (rootIndex === -1) return { notes: [], halfsteps: [] };
    return {
        notes: intervals.map(i => allNotes[(rootIndex + i) % 12]),
        halfsteps: intervals
    };
};

export default function ScaleAndChords() {
  const [scaleRoot, setScaleRoot] = useState(() => localStorage.getItem("scaleAndChordsScaleRoot") || "C");
  const [scaleType, setScaleType] = useState(() => localStorage.getItem("scaleAndChordsScaleType") || "ionian");
  const [chordMode, setChordMode] = useState<'triads' | 'sevenths'>(() => (localStorage.getItem("scaleAndChordsChordMode") as 'triads' | 'sevenths') || "sevenths");
  const [firstBar, setFirstBar] = useState(() => ({ root: localStorage.getItem("scaleAndChordsFirstBarRoot") || "G", chord: localStorage.getItem("scaleAndChordsFirstBarChord") || "7" }));
  const [secondBar, setSecondBar] = useState(() => ({ root: localStorage.getItem("scaleAndChordsSecondBarRoot") || "C", chord: localStorage.getItem("scaleAndChordsSecondBarChord") || "Maj7" }));
  const [visibleCode, setVisibleCode] = useState<'first' | 'second' | 'both'>('both');
  const [displayMode, setDisplayMode] = useState<"note" | "degree" | "noteAndDegree">(() => (localStorage.getItem("scaleAndChordsDisplayMode") as "note" | "degree" | "noteAndDegree") || "noteAndDegree");
  const [chordToneData, setChordToneData] = useState<ScaleNoteDisplayData[]>([]);

  // Save states to local storage
  useEffect(() => { localStorage.setItem("scaleAndChordsScaleRoot", scaleRoot); }, [scaleRoot]);
  useEffect(() => { localStorage.setItem("scaleAndChordsScaleType", scaleType); }, [scaleType]);
  useEffect(() => { localStorage.setItem("scaleAndChordsChordMode", chordMode); }, [chordMode]);
  useEffect(() => { localStorage.setItem("scaleAndChordsFirstBarRoot", firstBar.root); localStorage.setItem("scaleAndChordsFirstBarChord", firstBar.chord); }, [firstBar]);
  useEffect(() => { localStorage.setItem("scaleAndChordsSecondBarRoot", secondBar.root); localStorage.setItem("scaleAndChordsSecondBarChord", secondBar.chord); }, [secondBar]);
  useEffect(() => { localStorage.setItem("scaleAndChordsDisplayMode", displayMode); }, [displayMode]);

  // Adjust chord selection when mode changes
  useEffect(() => {
    const currentChords = chordMode === 'sevenths' ? seventhChordTypes : triadChordTypes;
    if (!Object.keys(currentChords).includes(firstBar.chord)) setFirstBar(prev => ({ ...prev, chord: Object.keys(currentChords)[0] }));
    if (!Object.keys(currentChords).includes(secondBar.chord)) setSecondBar(prev => ({ ...prev, chord: Object.keys(currentChords)[0] }));
  }, [chordMode, firstBar.chord, secondBar.chord]);

  // Calculate data for ChordToneDisplay
  useEffect(() => {
    const scaleNotesWithIntervals = getScaleNotes(scaleRoot, scaleType);
    
    const { notes: firstChordNotes, halfsteps: firstChordHalfsteps } = getChordNotes(firstBar.root, firstBar.chord, chordMode);
    const { notes: secondChordNotes, halfsteps: secondChordHalfsteps } = getChordNotes(secondBar.root, secondBar.chord, chordMode);

    const getRelDeg = (halfstep: number) => intervalMap[halfstep] || '';

    const data = scaleNotesWithIntervals.map(scaleNote => {
      const isInFirst = firstChordNotes.includes(scaleNote.note);
      const isInSecond = secondChordNotes.includes(scaleNote.note);
      
      let color = '#f3f4f6'; // Neutral
      let chord1Relative: string | undefined = undefined;
      let chord2Relative: string | undefined = undefined;

      if (isInFirst) {
        chord1Relative = getRelDeg(firstChordHalfsteps[firstChordNotes.indexOf(scaleNote.note)]);
      }
      if (isInSecond) {
        chord2Relative = getRelDeg(secondChordHalfsteps[secondChordNotes.indexOf(scaleNote.note)]);
      }

      if (isInFirst && isInSecond) {
        color = '#c084fc'; // Purple
      } else if (isInFirst) {
        color = '#fca5a5'; // Red
      } else if (isInSecond) {
        color = '#93c5fd'; // Blue
      }

      return {
        absoluteNote: scaleNote.note,
        keyRelative: scaleNote.interval,
        chord1Relative,
        chord2Relative,
        color,
      };
    });

    setChordToneData(data);

  }, [scaleRoot, scaleType, firstBar, secondBar, chordMode]);


  const chordOptions = chordMode === 'sevenths' ? seventhChordTypes : triadChordTypes;

  return (
    <>
      <div className="flex justify-center items-start mt-4 w-full max-w-screen-md mx-auto">
        <div className="w-full">
          <div className="text-center"><span>Scale: {scaleRoot} {scaleType}</span></div>
          <div className="flex justify-center mt-2">
            <button className={`mx-2 px-2 py-1 rounded-md min-w-[80px] ${visibleCode === 'first' ? 'bg-red-300' : 'bg-gray-100 hover:bg-red-200'}`} onClick={() => setVisibleCode('first')}>{firstBar.root}{firstBar.chord}</button>
            <button className={`mx-2 px-2 py-1 rounded-md min-w-[80px] ${visibleCode === 'second' ? 'bg-blue-300' : 'bg-gray-100 hover:bg-blue-200'}`} onClick={() => setVisibleCode('second')}>{secondBar.root}{secondBar.chord}</button>
            <button className={`mx-2 px-2 py-1 rounded-md ${visibleCode === 'both' ? 'bg-purple-300' : 'bg-gray-100 hover:bg-purple-200'}`} onClick={() => setVisibleCode('both')}>Both Chords</button>
          </div>
          <GuitarFretboard scaleRoot={scaleRoot} scaleType={scaleType} chord1={{ root: firstBar.root, type: firstBar.chord }} chord2={{ root: secondBar.root, type: secondBar.chord }} visibleChords={visibleCode} displayMode={displayMode} isDiatonic={false} chordMode={chordMode} />
          <ChordToneDisplay data={chordToneData} />
          <Accordion title="Settings">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="mr-2">Display:</label>
                <select value={displayMode} onChange={(e) => setDisplayMode(e.target.value as any)} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                  <option value="noteAndDegree">Degree/Note</option><option value="note">Note</option><option value="degree">Degree</option>
                </select>
              </div>
              <div>
                <label className="mr-2">Voicing:</label>
                <select value={chordMode} onChange={(e) => setChordMode(e.target.value as any)} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                  <option value="sevenths">7th Chords</option><option value="triads">Triads</option>
                </select>
              </div>
              <div>
                <label className="mr-2">Scale Root:</label>
                <select value={scaleRoot} onChange={(e) => setScaleRoot(e.target.value)} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                  <option value="C">C</option><option value="Db">Db/C#</option><option value="D">D</option><option value="Eb">Eb/D#</option><option value="E">E</option><option value="F">F</option><option value="Gb">Gb/F#</option><option value="G">G</option><option value="Ab">Ab/G#</option><option value="A">A</option><option value="Bb">Bb/A#</option><option value="B">B</option>
                </select>
              </div>
              <div>
                <label className="mr-2">Scale Type:</label>
                <select value={scaleType} onChange={(e) => setScaleType(e.target.value)} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                  <option value="ionian">Major (Ionian)</option><option value="dorian">Dorian</option><option value="phrygian">Phrygian</option><option value="lydian">Lydian</option><option value="mixolydian">Mixolydian</option><option value="aeolian">Minor (Aeolian)</option><option value="locrian">Locrian</option>
                </select>
              </div>
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mr-2">1st Bar Root:</label>
                  <select value={firstBar.root} onChange={(e) => setFirstBar(prev => ({...prev, root: e.target.value}))} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                    <option value="C">C</option><option value="Db">Db/C#</option><option value="D">D</option><option value="Eb">Eb/D#</option><option value="E">E</option><option value="F">F</option><option value="Gb">Gb/F#</option><option value="G">G</option><option value="Ab">Ab/G#</option><option value="A">A</option><option value="Bb">Bb/A#</option><option value="B">B</option>
                  </select>
                  <label className="mx-2">Chord:</label>
                  <select value={firstBar.chord} onChange={(e) => setFirstBar(prev => ({...prev, chord: e.target.value}))} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                    {Object.entries(chordOptions).map(([value, label]) => (<option key={value} value={value}>{label}</option>))}
                  </select>
                </div>
                <div>
                  <label className="mr-2">2nd Bar Root:</label>
                  <select value={secondBar.root} onChange={(e) => setSecondBar(prev => ({...prev, root: e.target.value}))} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                    <option value="C">C</option><option value="Db">Db/C#</option><option value="D">D</option><option value="Eb">Eb/D#</option><option value="E">E</option><option value="F">F</option><option value="Gb">Gb/F#</option><option value="G">G</option><option value="Ab">Ab/G#</option><option value="A">A</option><option value="Bb">Bb/A#</option><option value="B">B</option>
                  </select>
                  <label className="mx-2">Chord:</label>
                  <select value={secondBar.chord} onChange={(e) => setSecondBar(prev => ({...prev, chord: e.target.value}))} className="text-gray-800 rounded-md border border-gray-500 focus:outline-none">
                    {Object.entries(chordOptions).map(([value, label]) => (<option key={value} value={value}>{label}</option>))}
                  </select>
                </div>
              </div>
            </div>
          </Accordion>
        </div>
      </div>
    </>
  );
}