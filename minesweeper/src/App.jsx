import { useState } from "react";
import "./App.css";

const rows = 9;
const cols = 9;
const mines = 10;

const directions = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

function createEmptyBoard() {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    })),
  );
}

function populateMines(board, rows, cols, mines) {
  for (let i = 0; i < mines; i++) {
    let r, c;
    do {
      r = Math.floor(Math.random() * rows);
      c = Math.floor(Math.random() * cols);
    } while (board[r][c].isMine);

    board[r][c].isMine = true;
  }
  return board;
}

function calculateAdjacentMines(board, rows, cols) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue;

      let count = 0;
      for (const [dr, dc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (
          nr >= 0 &&
          nr < rows &&
          nc >= 0 &&
          nc < cols &&
          board[nr][nc].isMine
        ) {
          count++;
        }
      }
      board[r][c].adjacentMines = count;
    }
  }
  return board;
}

function initializeBoard() {
  const newBoard = createEmptyBoard();
  populateMines(newBoard, rows, cols, mines);
  return calculateAdjacentMines(newBoard, rows, cols);
}

function App() {
  const [board, setBoard] = useState(initializeBoard);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  function resetGame() {
    setBoard(initializeBoard());
    setGameOver(false);
    setGameWon(false);
  }

  function handleCellClick(row, col) {
    if (
      gameOver ||
      gameWon ||
      board[row][col].isRevealed ||
      board[row][col].isFlagged
    ) {
      return;
    }

    const newBoard = board.map((r) => r.map((c) => ({ ...c })));

    // Hit a mine: reveal all mines and end game
    if (newBoard[row][col].isMine) {
      newBoard.forEach((r) =>
        r.forEach((c) => {
          if (c.isMine) c.isRevealed = true;
        }),
      );
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    // Flood-fill reveal
    function reveal(r, c) {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return;
      const cell = newBoard[r][c];
      if (cell.isRevealed || cell.isFlagged || cell.isMine) return;

      cell.isRevealed = true;

      if (cell.adjacentMines === 0) {
        for (const [dr, dc] of directions) {
          reveal(r + dr, c + dc);
        }
      }
    }

    reveal(row, col);

    // Check for win: all non-mine cells are revealed
    const revealedCount = newBoard
      .flat()
      .filter((cell) => cell.isRevealed).length;
    if (revealedCount === rows * cols - mines) {
      setGameWon(true);
    }

    setBoard(newBoard);
  }

  function handleCellRightClick(e, r, c) {
    e.preventDefault();
    if (gameOver || gameWon || board[r][c].isRevealed) return;

    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    newBoard[r][c].isFlagged = !newBoard[r][c].isFlagged;
    setBoard(newBoard);
  }

  return (
    <div className="game-container">
      <div className="status-bar">
        <span>
          {gameOver ? "💀 Game Over!" : gameWon ? "🎉 You Win!" : "🙂 Playing"}
        </span>
        <button onClick={resetGame}>Restart</button>
      </div>

      <div className="board">
        {board.map((row, rIdx) => (
          <div key={rIdx} className="row">
            {row.map((cell, cIdx) => {
              let content = "";
              if (cell.isFlagged && !cell.isRevealed) {
                content = "🚩";
              } else if (cell.isRevealed) {
                if (cell.isMine) content = "💣";
                else if (cell.adjacentMines > 0) content = cell.adjacentMines;
              }

              return (
                <div
                  key={cIdx}
                  className={`cell ${cell.isRevealed ? "revealed" : ""}`}
                  onClick={() => handleCellClick(rIdx, cIdx)}
                  onContextMenu={(e) => handleCellRightClick(e, rIdx, cIdx)}
                >
                  {content}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
