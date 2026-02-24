import React, { useState, useCallback, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { Heart } from 'lucide-react';
import { DrumSequencer } from './components/DrumSequencer';
import { TransportControls } from './components/TransportControls';
import { GenreSelector } from './components/GenreSelector';
import { MiniPianoKeyboard } from './components/MiniPianoKeyboard';
import { ExportControls } from './components/ExportControls';
import { PatternLibrary } from './components/PatternLibrary';
import { SequencesBrowser } from './components/SequencesBrowser';
import { useAudioEngine } from './hooks/useAudioEngine';
import { GENRE_PRESETS, emptyGrid, type GenreKey } from './data/genrePresets';
import {
  INSTRUMENT_COUNT,
  STEP_COUNT,
  DEFAULT_INSTRUMENT_PARAMS,
  INSTRUMENT_DEFAULT_PITCHES,
  type InstrumentParams,
  InstrumentType,
} from './types/sequencer';

function makeDefaultParams(): InstrumentParams[] {
  return Array.from({ length: INSTRUMENT_COUNT }, (_, i) => ({
    ...DEFAULT_INSTRUMENT_PARAMS,
    pitch: INSTRUMENT_DEFAULT_PITCHES[i as InstrumentType] ?? 60,
  }));
}

export default function App() {
  const [steps, setSteps] = useState<boolean[][]>(() => GENRE_PRESETS.HipHop.steps);
  const [selectedInstrument, setSelectedInstrument] = useState(0);
  const [instrumentParams, setInstrumentParams] = useState<InstrumentParams[]>(makeDefaultParams);
  const [currentGenre, setCurrentGenre] = useState<string>('HipHop');
  const [customSampleNames, setCustomSampleNames] = useState<(string | undefined)[]>(
    new Array(INSTRUMENT_COUNT).fill(undefined)
  );
  const [isSequencesBrowserOpen, setIsSequencesBrowserOpen] = useState(false);

  const engine = useAudioEngine();

  // Sync steps to audio engine
  useEffect(() => {
    engine.setSteps(steps);
  }, [steps, engine.setSteps]);

  // Sync BPM to audio engine
  useEffect(() => {
    engine.setBPM(engine.state.bpm);
  }, []);

  const handleToggleStep = useCallback((instrIdx: number, stepIdx: number) => {
    setSteps(prev => {
      const next = prev.map(row => [...row]);
      next[instrIdx][stepIdx] = !next[instrIdx][stepIdx];
      return next;
    });
  }, []);

  const handleSelectInstrument = useCallback((instrIdx: number) => {
    setSelectedInstrument(instrIdx);
  }, []);

  const handleVolumeChange = useCallback((instrIdx: number, value: number) => {
    setInstrumentParams(prev => {
      const next = [...prev];
      next[instrIdx] = { ...next[instrIdx], volume: value };
      return next;
    });
    engine.setInstrumentVolume(instrIdx, value);
  }, [engine]);

  const handleCutChange = useCallback((instrIdx: number, value: number) => {
    setInstrumentParams(prev => {
      const next = [...prev];
      next[instrIdx] = { ...next[instrIdx], cut: value };
      return next;
    });
    engine.setInstrumentCut(instrIdx, value);
  }, [engine]);

  const handleBoostChange = useCallback((instrIdx: number, value: number) => {
    setInstrumentParams(prev => {
      const next = [...prev];
      next[instrIdx] = { ...next[instrIdx], boost: value };
      return next;
    });
    engine.setInstrumentBoost(instrIdx, value);
  }, [engine]);

  const handlePitchChange = useCallback((note: number) => {
    setInstrumentParams(prev => {
      const next = [...prev];
      next[selectedInstrument] = { ...next[selectedInstrument], pitch: note };
      return next;
    });
    engine.setInstrumentPitch(selectedInstrument, note);
  }, [selectedInstrument, engine]);

  const handleSelectGenre = useCallback((genre: GenreKey) => {
    const preset = GENRE_PRESETS[genre];
    setCurrentGenre(genre);
    setSteps(preset.steps.map(row => [...row]));
    engine.setBPM(preset.bpm);
    toast.success(`Loaded ${preset.label} preset`, {
      description: `${preset.bpm} BPM`,
      duration: 2000,
    });
  }, [engine]);

  const handleDropSample = useCallback(async (instrIdx: number, file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const success = await engine.loadCustomSample(instrIdx, arrayBuffer, file.name);
    if (success) {
      const shortName = file.name.replace(/\.[^.]+$/, '').slice(0, 12);
      setCustomSampleNames(prev => {
        const next = [...prev];
        next[instrIdx] = shortName;
        return next;
      });
      setInstrumentParams(prev => {
        const next = [...prev];
        next[instrIdx] = { ...next[instrIdx], customSampleName: shortName };
        return next;
      });
      toast.success(`Sample loaded: ${file.name}`, { duration: 2000 });
    } else {
      toast.error('Failed to decode audio file');
    }
  }, [engine]);

  const handleTriggerInstrument = useCallback((instrIdx: number) => {
    engine.triggerInstrument(instrIdx, 0);
  }, [engine]);

  const handleLoadPattern = useCallback((loadedSteps: boolean[][], bpm: number, genre: string) => {
    // Ensure the loaded grid has the correct number of rows (9 instruments)
    const normalizedSteps = Array.from({ length: INSTRUMENT_COUNT }, (_, i) =>
      loadedSteps[i] ?? new Array(STEP_COUNT).fill(false)
    );
    setSteps(normalizedSteps);
    engine.setBPM(bpm);
    setCurrentGenre(genre);
  }, [engine]);

  const handleBpmChange = useCallback((bpm: number) => {
    engine.setBPM(bpm);
  }, [engine]);

  const params = engine.getCurrentParams();
  const customBuffers = engine.getCustomBuffers();

  // Merge custom sample names into instrumentParams for display
  const displayParams = instrumentParams.map((p, i) => ({
    ...p,
    customSampleName: customSampleNames[i],
  }));

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: 'oklch(0.12 0.005 260)',
        backgroundImage: 'url(/assets/generated/studio-bg.dim_1920x1080.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay for readability */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'oklch(0.12 0.005 260 / 0.88)' }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <header className="border-b border-studio-border/60 px-4 py-3">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/assets/generated/beatforge-logo.dim_256x256.png"
                alt="DrumCraft Logo"
                className="w-10 h-10 rounded-sm"
                style={{ filter: 'drop-shadow(0 0 8px oklch(0.78 0.19 55 / 0.6))' }}
              />
              <div>
                <h1 className="orbitron text-xl font-bold tracking-widest text-studio-amber leading-none"
                  style={{ textShadow: '0 0 20px oklch(0.78 0.19 55 / 0.5)' }}>
                  DRUMCRAFT
                </h1>
                <p className="mono-text text-[10px] text-studio-teal tracking-widest uppercase">
                  Browser Beat Machine
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="mono-text text-[10px] text-studio-dim uppercase tracking-widest">
                Web Audio Engine · MIDI Export · WAV Render · 808 Bass
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 px-4 py-4">
          <div className="max-w-[1400px] mx-auto space-y-3">

            {/* Transport + Genre row */}
            <div className="panel p-3 flex flex-wrap items-center gap-4 justify-between">
              <TransportControls
                isPlaying={engine.state.isPlaying}
                bpm={engine.state.bpm}
                onPlay={engine.play}
                onStop={engine.stop}
                onReset={engine.reset}
                onBpmChange={handleBpmChange}
                onOpenSequences={() => setIsSequencesBrowserOpen(true)}
              />
              <GenreSelector
                selectedGenre={currentGenre}
                onSelectGenre={handleSelectGenre}
              />
            </div>

            {/* Main grid area */}
            <div className="flex gap-3">
              {/* Sequencer - takes most space */}
              <div className="flex-1 min-w-0">
                <DrumSequencer
                  steps={steps}
                  currentStep={engine.state.currentStep}
                  isPlaying={engine.state.isPlaying}
                  selectedInstrument={selectedInstrument}
                  instrumentParams={displayParams}
                  onToggleStep={handleToggleStep}
                  onSelectInstrument={handleSelectInstrument}
                  onVolumeChange={handleVolumeChange}
                  onCutChange={handleCutChange}
                  onBoostChange={handleBoostChange}
                  onDropSample={handleDropSample}
                  onTriggerInstrument={handleTriggerInstrument}
                />
              </div>

              {/* Right sidebar: Piano + Library */}
              <div className="w-72 shrink-0 flex flex-col gap-3">
                {/* Piano keyboard */}
                <div className="panel">
                  <MiniPianoKeyboard
                    selectedInstrument={selectedInstrument}
                    pitch={instrumentParams[selectedInstrument]?.pitch ?? 60}
                    onPitchChange={handlePitchChange}
                  />
                </div>

                {/* Pattern Library */}
                <PatternLibrary
                  currentSteps={steps}
                  currentBpm={engine.state.bpm}
                  currentGenre={currentGenre}
                  onLoadPattern={handleLoadPattern}
                />
              </div>
            </div>

            {/* Export controls */}
            <ExportControls
              steps={steps}
              bpm={engine.state.bpm}
              volumes={params.volumes}
              cuts={params.cuts}
              boosts={params.boosts}
              pitches={params.pitches}
              customBuffers={customBuffers}
            />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-studio-border/40 px-4 py-3 mt-4">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between flex-wrap gap-2">
            <div className="mono-text text-[10px] text-studio-dim">
              © {new Date().getFullYear()} DrumCraft — Browser Beat Machine
            </div>
            <div className="mono-text text-[10px] text-studio-dim flex items-center gap-1">
              Built with{' '}
              <Heart
                size={10}
                className="text-studio-amber fill-studio-amber"
                style={{ filter: 'drop-shadow(0 0 4px oklch(0.78 0.19 55 / 0.8))' }}
              />{' '}
              using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'drumcraft')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-studio-teal hover:text-studio-amber transition-colors"
                style={{ textDecoration: 'none' }}
              >
                caffeine.ai
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* Sequences Browser */}
      <SequencesBrowser
        isOpen={isSequencesBrowserOpen}
        onClose={() => setIsSequencesBrowserOpen(false)}
        onLoadPattern={handleLoadPattern}
      />

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'oklch(0.18 0.01 260)',
            border: '1px solid oklch(0.28 0.01 260)',
            color: 'oklch(0.85 0.01 260)',
            fontFamily: '"Share Tech Mono", monospace',
            fontSize: '12px',
          },
        }}
      />
    </div>
  );
}
