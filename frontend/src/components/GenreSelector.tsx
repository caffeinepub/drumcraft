import React from 'react';
import { GENRE_KEYS, GENRE_PRESETS, type GenreKey } from '../data/genrePresets';

interface GenreSelectorProps {
  selectedGenre: string;
  onSelectGenre: (genre: GenreKey) => void;
}

export function GenreSelector({ selectedGenre, onSelectGenre }: GenreSelectorProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="orbitron text-[10px] tracking-widest text-studio-teal uppercase mr-1">Genre</span>
      {GENRE_KEYS.map((key) => (
        <button
          key={key}
          className={`genre-btn ${selectedGenre === key ? 'selected' : ''}`}
          onClick={() => onSelectGenre(key)}
          style={
            selectedGenre === key
              ? {
                  borderColor: GENRE_PRESETS[key].color,
                  color: GENRE_PRESETS[key].color,
                  background: `${GENRE_PRESETS[key].color}22`,
                  boxShadow: `0 0 8px ${GENRE_PRESETS[key].color}44`,
                }
              : {}
          }
        >
          {GENRE_PRESETS[key].label}
        </button>
      ))}
    </div>
  );
}
