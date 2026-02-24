import React, { useState } from 'react';
import { X, FolderOpen, Trash2, Loader2, ListMusic, RefreshCw, AlertCircle } from 'lucide-react';
import { useListPatterns, useDeletePattern, useLoadPattern, stepsToGrid } from '../hooks/useQueries';
import type { DrumPattern } from '../backend';
import { GENRE_PRESETS } from '../data/genrePresets';
import { toast } from 'sonner';

interface SequencesBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadPattern: (steps: boolean[][], bpm: number, genre: string) => void;
}

export function SequencesBrowser({ isOpen, onClose, onLoadPattern }: SequencesBrowserProps) {
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [loadingId, setLoadingId] = useState<bigint | null>(null);

  const { data: patterns, isLoading, isError, refetch, isFetching } = useListPatterns();
  const deletePattern = useDeletePattern();
  const loadPattern = useLoadPattern();

  const handleLoad = async (pattern: DrumPattern) => {
    setLoadingId(pattern.id);
    try {
      const loaded = await loadPattern.mutateAsync(pattern.id);
      const grid = stepsToGrid(loaded.steps);
      onLoadPattern(grid, Number(loaded.bpm), loaded.genre);
      toast.success(`Loaded: ${loaded.name}`, { duration: 2000 });
      onClose();
    } catch {
      toast.error('Failed to load pattern. Please try again.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (pattern: DrumPattern) => {
    setDeletingId(pattern.id);
    try {
      await deletePattern.mutateAsync(pattern.id);
      toast.success(`Deleted: ${pattern.name}`, { duration: 2000 });
    } catch {
      toast.error('Failed to delete pattern. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const getGenreColor = (genre: string) => {
    const preset = GENRE_PRESETS[genre as keyof typeof GENRE_PRESETS];
    return preset?.color ?? '#888';
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'oklch(0.05 0.005 260 / 0.75)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col"
        style={{
          width: 'min(420px, 100vw)',
          background: 'oklch(0.14 0.008 260)',
          borderLeft: '1px solid oklch(0.28 0.01 260)',
          boxShadow: '-8px 0 32px oklch(0.05 0.005 260 / 0.8)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{ borderBottom: '1px solid oklch(0.22 0.01 260)' }}
        >
          <div className="flex items-center gap-2">
            <ListMusic size={16} style={{ color: 'oklch(0.72 0.17 195)' }} />
            <span className="orbitron text-sm font-bold tracking-widest" style={{ color: 'oklch(0.72 0.17 195)' }}>
              SEQUENCES
            </span>
            {patterns && (
              <span
                className="orbitron text-[9px] px-1.5 py-0.5 rounded-sm"
                style={{
                  background: 'oklch(0.65 0.18 195 / 0.15)',
                  border: '1px solid oklch(0.65 0.18 195 / 0.4)',
                  color: 'oklch(0.72 0.17 195)',
                }}
              >
                {patterns.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              className="w-8 h-8 flex items-center justify-center rounded-sm transition-colors"
              style={{
                background: 'oklch(0.18 0.01 260)',
                border: '1px solid oklch(0.28 0.01 260)',
                color: 'oklch(0.55 0.01 260)',
              }}
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh"
            >
              <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
            </button>
            <button
              className="w-8 h-8 flex items-center justify-center rounded-sm transition-colors"
              style={{
                background: 'oklch(0.18 0.01 260)',
                border: '1px solid oklch(0.28 0.01 260)',
                color: 'oklch(0.55 0.01 260)',
              }}
              onClick={onClose}
              title="Close"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 size={24} className="animate-spin" style={{ color: 'oklch(0.72 0.17 195)' }} />
              <span className="mono-text text-xs" style={{ color: 'oklch(0.45 0.01 260)' }}>
                Loading sequences...
              </span>
            </div>
          )}

          {isError && (
            <div
              className="flex items-center gap-2 p-3 rounded-sm mono-text text-xs"
              style={{
                background: 'oklch(0.6 0.22 25 / 0.1)',
                border: '1px solid oklch(0.6 0.22 25 / 0.3)',
                color: 'oklch(0.7 0.22 25)',
              }}
            >
              <AlertCircle size={14} />
              Failed to load sequences. Click refresh to try again.
            </div>
          )}

          {!isLoading && !isError && (!patterns || patterns.length === 0) && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <ListMusic size={32} style={{ color: 'oklch(0.3 0.01 260)' }} />
              <div className="text-center">
                <p className="orbitron text-xs tracking-widest" style={{ color: 'oklch(0.45 0.01 260)' }}>
                  NO SEQUENCES YET
                </p>
                <p className="mono-text text-[10px] mt-1" style={{ color: 'oklch(0.35 0.01 260)' }}>
                  Save a pattern from the Pattern Library to see it here
                </p>
              </div>
            </div>
          )}

          {patterns?.map((pattern) => (
            <div
              key={String(pattern.id)}
              className="rounded-sm overflow-hidden transition-all"
              style={{
                background: 'oklch(0.17 0.008 260)',
                border: '1px solid oklch(0.24 0.01 260)',
              }}
            >
              {/* Genre color accent bar */}
              <div
                className="h-0.5 w-full"
                style={{ background: getGenreColor(pattern.genre) }}
              />
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div
                      className="mono-text text-sm font-semibold truncate"
                      style={{ color: 'oklch(0.88 0.01 260)' }}
                    >
                      {pattern.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span
                        className="orbitron text-[9px] px-2 py-0.5 rounded-sm"
                        style={{
                          background: `${getGenreColor(pattern.genre)}22`,
                          color: getGenreColor(pattern.genre),
                          border: `1px solid ${getGenreColor(pattern.genre)}55`,
                        }}
                      >
                        {pattern.genre}
                      </span>
                      <span
                        className="orbitron text-[9px] px-2 py-0.5 rounded-sm"
                        style={{
                          background: 'oklch(0.78 0.19 55 / 0.1)',
                          color: 'oklch(0.78 0.19 55)',
                          border: '1px solid oklch(0.78 0.19 55 / 0.3)',
                        }}
                      >
                        {String(pattern.bpm)} BPM
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm orbitron text-[9px] tracking-wider font-semibold transition-all disabled:opacity-50"
                      style={{
                        background: 'oklch(0.65 0.18 195 / 0.15)',
                        border: '1px solid oklch(0.65 0.18 195 / 0.5)',
                        color: 'oklch(0.72 0.17 195)',
                      }}
                      onClick={() => handleLoad(pattern)}
                      disabled={loadingId === pattern.id}
                      title="Load this pattern into the sequencer"
                    >
                      {loadingId === pattern.id ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : (
                        <FolderOpen size={11} />
                      )}
                      Load
                    </button>
                    <button
                      className="w-7 h-7 flex items-center justify-center rounded-sm transition-all disabled:opacity-50"
                      style={{
                        background: 'oklch(0.6 0.22 25 / 0.12)',
                        border: '1px solid oklch(0.6 0.22 25 / 0.35)',
                        color: 'oklch(0.7 0.22 25)',
                      }}
                      onClick={() => handleDelete(pattern)}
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
              </div>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div
          className="px-4 py-2 shrink-0 mono-text text-[10px]"
          style={{
            borderTop: '1px solid oklch(0.22 0.01 260)',
            color: 'oklch(0.38 0.01 260)',
          }}
        >
          Click Load to restore a pattern into the sequencer
        </div>
      </div>
    </>
  );
}
