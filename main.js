import { useEffect, useRef, useState } from "react";

const GRID_SIZE = 20;
const CELL = 20; // px

function randomFood(snake) {
  while (true) {
    const food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((s) => s.x === food.x && s.y === food.y)) return food;
  }
}

export default function SnakeGame() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [dir, setDir] = useState({ x: 1, y: 0 });
  const [food, setFood] = useState(randomFood([{ x: 10, y: 10 }]));
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const dirRef = useRef(dir);
  dirRef.current = dir;

  // keyboard controls
  useEffect(() => {
    const handleKey = (e) => {
      if (gameOver) return;
      if (e.key === "ArrowUp" && dirRef.current.y !== 1) setDir({ x: 0, y: -1 });
      if (e.key === "ArrowDown" && dirRef.current.y !== -1)
        setDir({ x: 0, y: 1 });
      if (e.key === "ArrowLeft" && dirRef.current.x !== 1)
        setDir({ x: -1, y: 0 });
      if (e.key === "ArrowRight" && dirRef.current.x !== -1)
        setDir({ x: 1, y: 0 });
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameOver]);

  // game loop
  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = {
          x: prev[0].x + dirRef.current.x,
          y: prev[0].y + dirRef.current.y,
        };

        // wall collision
        if (head.x < 0 || head.y < 0 || head.x >= GRID_SIZE || head.y >= GRID_SIZE) {
          setGameOver(true);
          return prev;
        }

        // self collision
        if (prev.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          return prev;
        }

        let newSnake = [head, ...prev];

        // eat food
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 1);
          setFood(randomFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [food, gameOver]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDir({ x: 1, y: 0 });
    setFood(randomFood([{ x: 10, y: 10 }]));
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-900 text-white">
      <h1 className="text-3xl font-bold mb-4">🐍 Snake Game</h1>
      <p className="mb-2">Score: {score}</p>

      <div
        className="relative bg-zinc-800"
        style={{
          width: GRID_SIZE * CELL,
          height: GRID_SIZE * CELL,
        }}
      >
        {snake.map((s, i) => (
          <div
            key={i}
            className="absolute bg-green-500"
            style={{
              width: CELL,
              height: CELL,
              left: s.x * CELL,
              top: s.y * CELL,
            }}
          />
        ))}

        <div
          className="absolute bg-red-500"
          style={{
            width: CELL,
            height: CELL,
            left: food.x * CELL,
            top: food.y * CELL,
          }}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
            <p className="text-xl mb-3">Game Over</p>
            <button
              onClick={resetGame}
              className="px-4 py-2 bg-white text-black rounded"
            >
              Restart
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 text-sm text-zinc-400">Use Arrow Keys</p>
    </div>
  );
}
