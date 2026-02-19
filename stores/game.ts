import { makeAutoObservable } from "mobx";

type Player = "black" | "white";
type Cell = Player | null;
type Move = {
  player: Player;
  row: number;
  col: number;
};

class GameStore {
  boardSize = 15;
  board: Cell[][] = [];
  currentPlayer: Player = "black";
  winner: Player | null = null;
  moves: Move[] = [];
  replayIndex = 0;
  isReplaying = false;
  replayTimerId: number | null = null;
  shareVisible = false;
  shareTitle = "";
  shareDescription = "";

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.resetGame();
  }

  resetGame() {
    this.board = Array.from({ length: this.boardSize }, () => Array.from({ length: this.boardSize }, () => null));
    this.currentPlayer = "black";
    this.winner = null;
    this.moves = [];
    this.replayIndex = 0;
    this.stopReplay();
    this.shareVisible = false;
    this.shareTitle = "";
    this.shareDescription = "";
  }

  dropChess(row: number, col: number) {
    if (this.isReplaying || this.replayIndex > 0) {
      this.stopReplay();
      this.replayIndex = 0;
    }

    if (this.winner) {
      return;
    }

    if (this.board[row]?.[col] !== null) {
      return;
    }

    this.board[row][col] = this.currentPlayer;
    this.moves.push({ player: this.currentPlayer, row, col });

    if (this.checkWin(row, col, this.currentPlayer)) {
      this.winner = this.currentPlayer;
      this.replayIndex = this.moves.length;
      return;
    }

    this.currentPlayer = this.currentPlayer === "black" ? "white" : "black";
  }

  undoMove() {
    const lastMove = this.moves.pop();

    if (!lastMove) {
      return;
    }

    this.board[lastMove.row][lastMove.col] = null;
    this.currentPlayer = lastMove.player;
    this.winner = null;
    this.replayIndex = this.moves.length;
    this.recalculateWinner();
  }

  startReplay() {
    if (!this.winner || this.moves.length === 0) {
      return;
    }

    this.stopReplay();
    this.replayIndex = 0;
    this.isReplaying = true;

    this.replayTimerId = window.setInterval(() => {
      if (this.replayIndex >= this.moves.length) {
        this.stopReplay();
        this.replayIndex = this.moves.length;
        return;
      }

      this.replayIndex += 1;
    }, 1000);
  }

  pauseReplay() {
    this.stopReplay();
  }

  stopReplay() {
    if (this.replayTimerId !== null) {
      window.clearInterval(this.replayTimerId);
      this.replayTimerId = null;
    }

    this.isReplaying = false;
  }

  setReplayIndex(index: number) {
    const clamped = Math.max(0, Math.min(index, this.moves.length));
    this.replayIndex = clamped;
  }

  buildBoardFromMoves(moveCount: number) {
    const board = Array.from({ length: this.boardSize }, () => Array.from({ length: this.boardSize }, () => null));

    for (let index = 0; index < moveCount; index += 1) {
      const move = this.moves[index];
      board[move.row][move.col] = move.player;
    }

    return board;
  }

  recalculateWinner() {
    for (const move of this.moves) {
      if (this.checkWin(move.row, move.col, move.player)) {
        this.winner = move.player;
        return;
      }
    }
  }

  checkWin(row: number, col: number, player: Player) {
    const directions = [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ];

    return directions.some(([dr, dc]) => {
      let count = 1;

      count += this.countDirection(row, col, dr, dc, player);
      count += this.countDirection(row, col, -dr, -dc, player);

      return count >= 5;
    });
  }

  countDirection(row: number, col: number, dr: number, dc: number, player: Player) {
    let r = row + dr;
    let c = col + dc;
    let count = 0;

    while (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize && this.board[r][c] === player) {
      count += 1;
      r += dr;
      c += dc;
    }

    return count;
  }

  get turnText() {
    if (this.winner === "black") {
      return "Black Wins!";
    }

    if (this.winner === "white") {
      return "White Wins!";
    }

    return this.currentPlayer === "black" ? "Black's Turn" : "White's Turn";
  }

  get moveHistory() {
    return this.moves.map((move) => ({
      player: move.player,
      row: move.row,
      col: move.col,
    }));
  }

  get currentMoveNumber() {
    if (this.isReplaying || this.replayIndex > 0) {
      return this.replayIndex;
    }

    return this.moves.length;
  }

  get displayBoard() {
    if (this.isReplaying || this.replayIndex > 0) {
      return this.buildBoardFromMoves(this.replayIndex);
    }

    return this.board;
  }

  get canUndo() {
    return this.moves.length > 0;
  }

  openShareModal() {
    if (!this.winner) {
      return;
    }

    this.shareVisible = true;
  }

  closeShareModal() {
    this.shareVisible = false;
    this.shareTitle = "";
    this.shareDescription = "";
  }

  setShareTitle(value: string) {
    this.shareTitle = value;
  }

  setShareDescription(value: string) {
    this.shareDescription = value;
  }

  get recording() {
    if (!this.winner) {
      return null;
    }

    return {
      boardSize: this.boardSize,
      winner: this.winner,
      moves: this.moves.map((move) => ({ ...move })),
    };
  }
}

const gameStore = new GameStore();

export default gameStore;