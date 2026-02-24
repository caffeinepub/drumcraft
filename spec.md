# Specification

## Summary
**Goal:** Add an 808 bass instrument, a Trap genre preset, fix pattern save/load functionality, and add a prominent Sequences browser to the DrumCraft sequencer.

**Planned changes:**
- Add an 808 bass instrument row to the sequencer grid, synthesized via Web Audio API (sub-bass oscillator with pitch envelope and long decay), with per-instrument volume/cut/boost controls and inclusion in MIDI and WAV exports
- Add a Trap genre preset to the genre selector with ~140 BPM, rapid hi-hat rolls, kick on beats 1 and 3, snare on beat 3, and 808 bass hits, with a distinct accent color
- Fix pattern save/load in PatternLibrary and associated React Query hooks so saving persists to the backend, the list refreshes on save/delete, and loading a pattern correctly restores the step grid and BPM into the sequencer state; show error states on failure
- Add a "Sequences" button in the main UI header/transport bar that opens a panel or modal listing all saved patterns with name, genre, and BPM, along with Load and Delete actions per entry

**User-visible outcome:** Users can sequence 808 bass hits, load a Trap preset, reliably save and load patterns, and browse all saved sequences from a dedicated Sequences button in the main UI.
