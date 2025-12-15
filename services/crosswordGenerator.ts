import { CrosswordLevel, CrosswordWord, Course } from '../types';
import { QUESTION_BANK } from '../constants';

export const generateCrossword = (course: Course, topic: string): CrosswordLevel => {
    const words = QUESTION_BANK[course]?.[topic];
    if (!words || words.length === 0) {
        return { gridSize: 15, words: [] };
    }

    const shuffledWords = [...words].sort(() => Math.random() - 0.5);
    const selectedWords: CrosswordWord[] = [];
    const gridSize = 15;
    const grid: string[][] = Array(gridSize).fill(null).map(() => Array(gridSize).fill(''));

    // Helper: Check if word fits
    const canPlaceWord = (word: string, row: number, col: number, orientation: 'across' | 'down'): boolean => {
        if (orientation === 'across') {
            if (col + word.length > gridSize) return false;
            for (let i = 0; i < word.length; i++) {
                const cell = grid[row][col + i];
                // Check conflicts: cell occupied by mismatch
                if (cell !== '' && cell !== word[i]) return false;
                
                // Check immediate neighbors (except intersection point) logic can be complex
                // Simplified: Just ensure we don't overwrite mismatched chars
            }
        } else {
            if (row + word.length > gridSize) return false;
            for (let i = 0; i < word.length; i++) {
                const cell = grid[row + i][col];
                if (cell !== '' && cell !== word[i]) return false;
            }
        }
        return true;
    };

    // Helper: Place word
    const placeWordInGrid = (wObj: {word: string, clue: string}, row: number, col: number, orientation: 'across' | 'down', id: number) => {
        const word = wObj.word;
        if (orientation === 'across') {
            for (let i = 0; i < word.length; i++) grid[row][col + i] = word[i];
        } else {
            for (let i = 0; i < word.length; i++) grid[row + i][col] = word[i];
        }
        selectedWords.push({
            id,
            word,
            start: [row, col],
            orientation,
            clue: wObj.clue
        });
    };

    // 1. Place longest word in center vertical (Spine)
    const longWords = [...shuffledWords].sort((a, b) => b.word.length - a.word.length);
    const spine = longWords[0];
    const spineRow = Math.max(0, Math.floor((gridSize - spine.word.length) / 2));
    const spineCol = Math.floor(gridSize / 2);
    
    placeWordInGrid(spine, spineRow, spineCol, 'down', 1);
    
    // Remove spine from pool
    const remaining = shuffledWords.filter(w => w.word !== spine.word);
    
    // 2. Try to add Ribs
    let wordId = 2;
    // Iterate through spine letters
    for (let i = 0; i < spine.word.length; i++) {
        const char = spine.word[i];
        const r = spineRow + i;
        const c = spineCol;

        // Try to find a word that contains this char
        const candidate = remaining.find(w => w.word.includes(char));
        if (candidate) {
            const charIndex = candidate.word.indexOf(char);
            // Calculate start pos
            const ribStartCol = c - charIndex;
            const ribStartRow = r;
            
            // Check bounds and placement
            if (ribStartCol >= 0 && canPlaceWord(candidate.word, ribStartRow, ribStartCol, 'across')) {
                placeWordInGrid(candidate, ribStartRow, ribStartCol, 'across', wordId++);
                // Remove from remaining to avoid dupes
                const idx = remaining.indexOf(candidate);
                if (idx > -1) remaining.splice(idx, 1);
            }
        }
        if (selectedWords.length > 8) break; // Limit ribs
    }

    // SAVE TO GLOBAL STATE
    if (window.activePuzzleState) {
        window.activePuzzleState.grid = grid;
        window.activePuzzleState.isRevealed = false;
    }

    return {
        gridSize,
        words: selectedWords
    };
};