import React, { useEffect, useRef, useState } from 'react';
import { retroAudio } from '../utils/retroAudio';

const GRID = 16;
const INITIAL_SNAKE = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

function randomFood(snake) {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 12, y: 8 });
  const [dir, setDir] = useState({ x: 1, y: 0 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const dirRef = useRef(dir);
  dirRef.current = dir;

  const reset = () => {
    retroAudio.click();
    setSnake(INITIAL_SNAKE);
    setFood({ x: 12, y: 8 });
    setDir({ x: 1, y: 0 });
    dirRef.current = { x: 1, y: 0 };
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!running) return;
      const cur = dirRef.current;
      if (e.key === 'ArrowUp' || e.key === 'w') {
        if (cur.y === 0) setDir({ x: 0, y: -1 });
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        if (cur.y === 0) setDir({ x: 0, y: 1 });
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        if (cur.x === 0) setDir({ x: -1, y: 0 });
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        if (cur.x === 0) setDir({ x: 1, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [running]);

  useEffect(() => {
    if (!running || gameOver) return;
    const tick = setInterval(() => {
      setSnake((prev) => {
        const d = dirRef.current;
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };
        if (
          head.x < 0 ||
          head.x >= GRID ||
          head.y < 0 ||
          head.y >= GRID ||
          prev.some((seg) => seg.x === head.x && seg.y === head.y)
        ) {
          retroAudio.gameOver();
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const next = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          retroAudio.score();
          setScore((s) => {
            const ns = s + 10;
            setBest((b) => Math.max(b, ns));
            return ns;
          });
          setFood(randomFood(next));
        } else {
          next.pop();
        }
        return next;
      });
    }, 130);
    return () => clearInterval(tick);
  }, [running, gameOver, food]);

  const steer = (nx, ny) => {
    const cur = dirRef.current;
    if ((nx !== 0 && cur.x === 0) || (ny !== 0 && cur.y === 0)) {
      setDir({ x: nx, y: ny });
    }
  };

  return (
    <div className="snake-app">
      <div className="snake-topbar">
        <span>SCORE: {score}</span>
        <span>BEST: {best}</span>
        <button type="button" className="win-btn" onClick={reset}>
          {running ? 'Restart' : gameOver ? 'Play Again' : 'Start Game'}
        </button>
      </div>

      <div className="snake-board" aria-label="Retro Snake Board">
        {Array.from({ length: GRID * GRID }).map((_, idx) => {
          const x = idx % GRID;
          const y = Math.floor(idx / GRID);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isBody = !isHead && snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={idx}
              className={`snake-cell ${isHead ? 'head' : ''} ${isBody ? 'body' : ''} ${
                isFood ? 'food' : ''
              }`}
            />
          );
        })}
        {(!running || gameOver) && (
          <div className="snake-overlay">
            <div>{gameOver ? 'GAME OVER' : 'PIXEL SNAKE.EXE'}</div>
            <small>Use Arrow Keys / WASD or buttons below</small>
            <button type="button" className="win-btn" onClick={reset}>
              {gameOver ? 'Retry' : 'Start'}
            </button>
          </div>
        )}
      </div>

      <div className="snake-controls">
        <button type="button" className="win-btn" onClick={() => steer(0, -1)}>
          ▲
        </button>
        <div className="snake-controls-row">
          <button type="button" className="win-btn" onClick={() => steer(-1, 0)}>
            ◀
          </button>
          <button type="button" className="win-btn" onClick={() => steer(0, 1)}>
            ▼
          </button>
          <button type="button" className="win-btn" onClick={() => steer(1, 0)}>
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
