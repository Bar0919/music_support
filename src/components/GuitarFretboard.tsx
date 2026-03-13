import React, { useEffect, useRef } from "react";
import { Fretboard } from "@moonwave99/fretboard.js";

// Type for chord definition
interface Chord {
  root: string;
  type: string;
}

// Type for chord interval definitions
interface ChordIntervals {
  [key: string]: number[];
}

interface GuitarFretboardProps {
  scaleRoot: string;
  scaleType: string;
  chord1?: Chord;
  chord2?: Chord;
  visibleChords?: "first" | "second" | "both";
  displayMode: "note" | "degree" | "noteAndDegree";
  isDiatonic: boolean;
  chordMode?: "triads" | "sevenths";
}

// Helper function to get chord tones as absolute notes for non-diatonic chords
const getChordTones = (root: string, chordType: string, chordMode: "triads" | "sevenths" = "sevenths"): string[] => {
  const notes = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  
  const intervals: { [key: string]: { [key: string]: number[] } } = {
    sevenths: {
      Maj7: [0, 4, 7, 11],
      m7: [0, 3, 7, 10],
      "7": [0, 4, 7, 10],
      m7b5: [0, 3, 6, 10],
    },
    triads: {
      Maj: [0, 4, 7],
      m: [0, 3, 7],
      dim: [0, 3, 6],
    },
  };

  // Adjust chordType for triads if necessary
  let effectiveChordType = chordType;
  if (chordMode === 'triads') {
    if (chordType === 'Maj7') effectiveChordType = 'Maj';
    if (chordType === 'm7') effectiveChordType = 'm';
    if (chordType === '7') effectiveChordType = 'Maj'; // Dominant 7th becomes Major triad
    if (chordType === 'm7b5') effectiveChordType = 'dim';
  }

  const rootIndex = notes.indexOf(root);
  if (rootIndex === -1) return [];

  const chordIntervals = intervals[chordMode]?.[effectiveChordType];
  if (!chordIntervals) return [];

  return chordIntervals.map(halfSteps => notes[(rootIndex + halfSteps) % 12]);
};

export default function GuitarFretboard({
  scaleRoot,
  scaleType,
  chord1,
  chord2,
  visibleChords = "both",
  displayMode,
  isDiatonic,
  chordMode = "sevenths",
}: GuitarFretboardProps) {
  const fretboardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (fretboardRef.current) {
      fretboardRef.current.innerHTML = "";

      const fretboard = new Fretboard({
        el: fretboardRef.current,
        dotSize: 28,
        highlightFill: "whitesmoke",
        width: 960,
      });

      fretboard.renderScale({
        root: scaleRoot,
        type: scaleType,
      });

      fretboard.style({
        text: ({ interval, note }: { interval: any; note: any }) => {
          switch (displayMode) {
            case "note": return note;
            case "degree": return interval;
            case "noteAndDegree": return `${interval}/${note}`;
            default: return "";
          }
        },
        fontSize: 10,
      });

      if (isDiatonic && chord1) {
        const chordsDefinition: { [key: string]: { [key: string]: string[] } } = {
          sevenths: {
            I_Maj7: ["1P", "3M", "5P", "7M"],
            II_m7: ["2M", "4P", "6M", "1P"],
            III_m7: ["3M", "5P", "7M", "2M"],
            IV_Maj7: ["4P", "6M", "1P", "3M"],
            V_7: ["5P", "7M", "2M", "4P"],
            VI_m7: ["6M", "1P", "3M", "5P"],
            VII_m7b5: ["7M", "2M", "4P", "6M"],
          },
          triads: {
            I_Maj: ["1P", "3M", "5P"],
            II_m: ["2M", "4P", "6M"],
            III_m: ["3M", "5P", "7M"],
            IV_Maj: ["4P", "6M", "1P"],
            V_Maj: ["5P", "7M", "2M"],
            VI_m: ["6M", "1P", "3M"],
            VII_dim: ["7M", "2M", "4P"],
          },
        };
        
        const chordComponent = chordsDefinition[chordMode]?.[chord1.type] || [];

        chordComponent.forEach((interval, index) => {
          fretboard.style({
            filter: { interval: interval },
            fill: index === 0 ? "orange" : "skyblue",
          });
        });

      } else {
        const chord1Tones = chord1 ? getChordTones(chord1.root, chord1.type, chordMode) : [];
        const chord2Tones = chord2 ? getChordTones(chord2.root, chord2.type, chordMode) : [];

        const firstChordColor = "#fca5a5";
        const secondChordColor = "#93c5fd";
        const overlapColor = "#c084fc";

        const showFirst = visibleChords === "first" || visibleChords === "both";
        const showSecond = visibleChords === "second" || visibleChords === "both";

        const overlappingNotes = chord1Tones.filter(note => chord2Tones.includes(note));

        if (showFirst) {
          chord1Tones.forEach((note: string) => {
            if (!overlappingNotes.includes(note) || !showSecond) {
              fretboard.style({ filter: { note: note }, fill: firstChordColor });
            }
          });
        }

        if (showSecond) {
          chord2Tones.forEach((note: string) => {
            if (!overlappingNotes.includes(note) || !showFirst) {
              fretboard.style({ filter: { note: note }, fill: secondChordColor });
            }
          });
        }
        
        if (showFirst && showSecond) {
            overlappingNotes.forEach((note: string) => {
                fretboard.style({ filter: { note: note }, fill: overlapColor });
            });
        }
      }
    }
  }, [scaleRoot, scaleType, chord1, chord2, visibleChords, displayMode, isDiatonic, chordMode]);

  return (
    <div className="overflow-x-auto">
      <figure ref={fretboardRef} className="flex-none"></figure>
    </div>
  );
}
