import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type PatternId = bigint;
export type InstrumentIndex = bigint;
export interface Step {
    instrumentIndex: InstrumentIndex;
    stepIndex: StepIndex;
    isActive: boolean;
}
export type StepIndex = bigint;
export interface DrumPattern {
    id: PatternId;
    bpm: bigint;
    name: string;
    steps: Array<Step>;
    genre: string;
    timestamp: bigint;
}
export interface backendInterface {
    deletePattern(id: PatternId): Promise<void>;
    listAllPatterns(): Promise<Array<DrumPattern>>;
    listPatternsByGenre(genre: string): Promise<Array<DrumPattern>>;
    listPatternsByTimestamp(): Promise<Array<DrumPattern>>;
    loadPatternById(id: PatternId): Promise<DrumPattern>;
    savePattern(name: string, bpm: bigint, genre: string, steps: Array<Step>): Promise<PatternId>;
}
