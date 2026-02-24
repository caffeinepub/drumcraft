import React, { useState } from 'react';
import { Save, Trash2, FolderOpen, Loader2, Library, AlertCircle } from 'lucide-react';
import { useListPatterns, useSavePattern, useDeletePattern, useLoadPattern, stepsToGrid } from '../hooks/useQueries';
import type { DrumPattern } from '../backend';
import { GENRE_PRESETS } from '../data/genrePresets';
import { toast } from 'sonner';

interface PatternLibraryProps {
  currentSteps: boolean[][];
  currentBpm: number;
  currentGenre: string;
  onLoadPattern: (steps: boolean[][], bpm: number, genre: string) => void;
}

export function PatternLibrary({
  currentSteps,
  currentBpm,
  currentGenre,
  onLoadPattern,
}: PatternLibraryProps) {
  const [saveName, setSaveName] = useState('');
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [loadingId, setLoadingId] = useState<bigint | null>(null);

  const { data: patterns, isLoading } = useListPatterns();
  const savePattern = useSavePattern();
  const deletePattern = useDeletePattern();
  const loadPattern = useLoadPattern();

  const handleSave = async () => {
    if (!saveName.trim()) return;
    try {
      await savePattern.mutateAsync({
        name: saveName.trim(),
        bpm: currentBpm,
        genre: currentGenre,
        steps: currentSteps,
      });
      setSaveName('');
      toast.success('Pattern saved!', { duration: 2000 });
    } catch (err) {
      toast.error('Failed to save pattern. Please try again.');
    }
  };

  const handleLoad = async (pattern: DrumPattern) => {
    setLoadingId(pattern.id);
    try {
      const loaded = await loadPattern.mutateAsync(pattern.id);
      const grid = stepsToGrid(loaded.steps);
      onLoadPattern(grid, Number(loaded.bpm), loaded.genre);
      toast.success(`Loaded: ${loaded.name}`, { duration: 2000 });
    } catch (err) {
      toast.error('Failed to load pattern. Please try again.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    setDeletingId(id);
    try {
      await deletePattern.mutateAsync(id);
      toast.success(`Deleted: ${name}`, { duration: 2000 });
    } catch (err) {
      toast.error('Failed to delete pattern. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const getGenreColor = (genre: string) => {
    const preset = GENRE_PRESETS[genre as keyof typeof GENRE_PRESETS];
    return preset?.color ?? 'oklch(0.55 0.01 260)';
  };

  const isSaving = savePattern.isPending;

  return (
    <div className="panel flex flex-col h-full">
      <div className="panel-header flex items-center gap-2">
        <Library size={10} />
        Pattern Library
      </div>

      {/* Save section */}
      <div className="p-3 border-b border-studio-border">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Pattern name..."
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            className="flex-1 px-2 py-1.5 rounded-sm mono-text text-xs"
            style={{
              background: 'oklch(0.12 0.005 260)',
              border: '1px solid oklch(0.28 0.01 260)',
              color: 'oklch(0.85 0.01 260)',
              outline: 'none',
            }}
            maxLength={40}
          />
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm orbitron text-[10px] tracking-wider font-semibold transition-all disabled:opacity-50"
            style={{
              background: saveName.trim() ? 'oklch(0.72 0.18 55 / 0.2)' : 'oklch(0.18 0.01 260)',
              border: `1px solid ${saveName.trim() ? 'oklch(0.72 0.18 55)' : 'oklch(0.28 0.01 260)'}`,
              color: saveName.trim() ? 'oklch(0.78 0.19 55)' : 'oklch(0.45 0.01 260)',
            }}
            onClick={handleSave}
            disabled={!saveName.trim() || isSaving}
          >
            {isSaving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
            Save
          </button>
        </div>
        {savePattern.isError && (
          <div className="flex items-center gap-1 mt-1.5 text-[10px] mono-text" style={{ color: 'oklch(0.7 0.22 25)' }}>
            <AlertCircle size={10} />
            Save failed — check connection
          </div>
        )}
      </div>

      {/* Pattern list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ maxHeight: 280 }}>
        {isLoading && (
          <div className="flex items-center justify-center py-6 gap-2 text-studio-muted">
            <Loader2 size={14} className="animate-spin" />
            <span className="mono-text text-xs">Loading...</span>
          </div>
        )}
        {!isLoading && (!patterns || patterns.length === 0) && (
          <div className="text-center py-6 mono-text text-xs text-studio-dim">
            No saved patterns yet
          </div>
        )}
        {patterns?.map((pattern) => (
          <div
            key={String(pattern.id)}
            className="flex items-center gap-2 p-2 rounded-sm transition-colors hover:bg-studio-surface group"
            style={{ border: '1px solid oklch(0.22 0.01 260)' }}
          >
            <div className="flex-1 min-w-0">
              <div className="mono-text text-xs text-foreground truncate font-semibold">
                {pattern.name}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="orbitron text-[9px] px-1.5 py-0.5 rounded-sm"
                  style={{
                    background: `${getGenreColor(pattern.genre)}22`,
                    color: getGenreColor(pattern.genre),
                    border: `1px solid ${getGenreColor(pattern.genre)}44`,
                  }}
                >
                  {pattern.genre}
                </span>
                <span className="mono-text text-[9px] text-studio-muted">{String(pattern.bpm)} BPM</span>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                className="w-7 h-7 flex items-center justify-center rounded-sm transition-colors"
                style={{
                  background: 'oklch(0.65 0.18 195 / 0.15)',
                  border: '1px solid oklch(0.65 0.18 195 / 0.4)',
                  color: 'oklch(0.72 0.17 195)',
                }}
                onClick={() => handleLoad(pattern)}
                disabled={loadingId === pattern.id}
                title="Load pattern"
              >
                {loadingId === pattern.id ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  <FolderOpen size={11} />
                )}
              </button>
              <button
                className="w-7 h-7 flex items-center justify-center rounded-sm transition-colors"
                style={{
                  background: 'oklch(0.6 0.22 25 / 0.15)',
                  border: '1px solid oklch(0.6 0.22 25 / 0.4)',
                  color: 'oklch(0.7 0.22 25)',
                }}
                onClick={() => handleDelete(pattern.id, pattern.name)}
                disabled={deletingId === pattern.id}
                title="Delete pattern"
              >
                {deletingId === pattern.id ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  <Trash2 size={11} />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
