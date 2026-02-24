import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { DrumPattern, Step } from '../backend';
import { INSTRUMENT_COUNT, STEP_COUNT } from '../types/sequencer';

export function useListPatterns() {
  const { actor, isFetching } = useActor();
  return useQuery<DrumPattern[]>({
    queryKey: ['patterns'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPatternsByTimestamp();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSavePattern() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      bpm,
      genre,
      steps,
    }: {
      name: string;
      bpm: number;
      genre: string;
      steps: boolean[][];
    }) => {
      if (!actor) throw new Error('Actor not ready');
      const stepData: Step[] = [];
      for (let i = 0; i < INSTRUMENT_COUNT; i++) {
        for (let s = 0; s < STEP_COUNT; s++) {
          stepData.push({
            instrumentIndex: BigInt(i),
            stepIndex: BigInt(s),
            isActive: steps[i]?.[s] ?? false,
          });
        }
      }
      return actor.savePattern(name, BigInt(bpm), genre, stepData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patterns'] });
    },
  });
}

export function useDeletePattern() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.deletePattern(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patterns'] });
    },
  });
}

export function useLoadPattern() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.loadPatternById(id);
    },
  });
}

// Convert backend DrumPattern steps to frontend boolean grid
// Supports up to INSTRUMENT_COUNT instruments (now 9, including 808)
export function stepsToGrid(steps: Step[]): boolean[][] {
  const grid: boolean[][] = Array.from({ length: INSTRUMENT_COUNT }, () =>
    new Array(STEP_COUNT).fill(false)
  );
  for (const step of steps) {
    const instrIdx = Number(step.instrumentIndex);
    const stepIdx = Number(step.stepIndex);
    if (instrIdx < INSTRUMENT_COUNT && stepIdx < STEP_COUNT) {
      grid[instrIdx][stepIdx] = step.isActive;
    }
  }
  return grid;
}
