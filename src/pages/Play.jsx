import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import quit from '../images/Anime17.png'
import obj from '../images/Anime18.png'
import ball from '../images/Anime26.png'
import finish from '../images/Anime8.png'
import i4 from '../images/I4.png'
import i5 from '../images/I5.png'
import i6 from '../images/I6.png'
import i7 from '../images/I7.png'
import Phaser from 'phaser'
import { getQuestion } from '../api/mathAPI'
import ProblemDisplay from '../api/problemDisplay'
import WinVideo from '../images/WinVideo.mp4'
import { signOut } from 'firebase/auth'
import { auth } from '../components/Firebase'
import { persistGameResult } from '../api/gameStats'
import { FaClock, FaMoon, FaPlay, FaSignOutAlt, FaSun, FaVolumeMute, FaVolumeUp } from 'react-icons/fa'
const Play = () => {
  const objRef = useRef([]);
  const ballRef = useRef(null);
  const sceneRef = useRef(null);
  const gameRef = useRef(null);
  const muteRef = useRef(false);
  const pauseRef = useRef(false);
  const collisionRef = useRef(false);
  const obstaclesRef = useRef([]);
  const downRef = useRef(false);
  const timeRef = useRef(null);
  const finishRef = useRef(false);
  const navigate = useNavigate();

  const [started, setStarted] = useState(false);
  const [position, setPosition] = useState({ x: 120, y: 56 });
  const [mute, setMute] = useState(false);
  const [problem, setProblem] = useState(null);
  const [timer, setTimer] = useState(0);
  const [levels, setLevels] = useState("");
  const [showWin, setShowWin] = useState(false);
  const [obstacles, setObstacles] = useState([]);
  const [level, setLevel] = useState(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const obstacle_size = 260;
  const SPEED = 15;
  const ball_size = 120;
  const w = 1300;
  const h = 550;
  const finishX = 1120;
  const finishY = 430;
  const finishSize = 150;

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("username");
      localStorage.removeItem("email");
      localStorage.removeItem("role");
      localStorage.removeItem("uid");

      window.location.href = "/Login";
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const saveGameProgress = async (finalTimer, finalLevel, won = false) => {
    try {
      await persistGameResult({
        timer: finalTimer,
        level: finalLevel,
        won,
      });
    } catch (error) {
      console.error('Failed to save game progress:', error);
    }
  };

  useEffect(() => {
    setUsername(localStorage.getItem("username"));
    setEmail(localStorage.getItem("email"));
    setDarkMode(localStorage.getItem('theme') === 'dark');
  }, []);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const isDark = darkMode;

  // Obstacle layouts — count increases each level:
  //   Level 1 →  8 obstacles  (sparse,  easy)
  //   Level 2 → 14 obstacles  (moderate)
  //   Level 3 → 20 obstacles  (dense,   hard)
  // Arena: x 120–1200, y 90–460.
  // Ball spawns at (120,56) — top-left.  Finish is at (1120,430) — bottom-right.
  // Gap is always kept around the spawn column (x<260) and the finish corner.
  const OBSTACLE_LAYOUTS = {
    1: [
      // Row A — upper band, 4 obstacles spread across middle of arena
      { x: 340, y: 115 }, { x: 530, y: 115 }, { x: 730, y: 115 }, { x: 930, y: 115 },
      // Row B — mid-height, 3 staggered (leave path top & bottom)
      { x: 430, y: 255 }, { x: 670, y: 255 }, { x: 910, y: 255 },
      // Row C — lower band, 1 obstacle away from finish corner
      { x: 500, y: 380 },
    ],
    2: [
      // Row A — upper (5)
      { x: 280, y: 110 }, { x: 450, y: 110 }, { x: 620, y: 110 },
      { x: 800, y: 110 }, { x: 970, y: 110 },
      // Row B — mid-upper staggered (4)
      { x: 360, y: 210 }, { x: 560, y: 210 }, { x: 740, y: 210 }, { x: 920, y: 210 },
      // Row C — mid-lower (3)
      { x: 310, y: 320 }, { x: 560, y: 320 }, { x: 800, y: 320 },
      // Row D — lower band (2, clear of finish corner)
      { x: 380, y: 400 }, { x: 640, y: 400 },
    ],
    3: [
      // Row A — upper (6)
      { x: 255, y: 105 }, { x: 390, y: 105 }, { x: 530, y: 105 },
      { x: 670, y: 105 }, { x: 820, y: 105 }, { x: 970, y: 105 },
      // Row B — mid-upper staggered (5)
      { x: 320, y: 195 }, { x: 470, y: 195 }, { x: 620, y: 195 },
      { x: 775, y: 195 }, { x: 930, y: 195 },
      // Row C — mid (5)
      { x: 255, y: 295 }, { x: 420, y: 295 }, { x: 590, y: 295 },
      { x: 760, y: 295 }, { x: 930, y: 295 },
      // Row D — lower (4, gap before finish at x=1120)
      { x: 290, y: 390 }, { x: 470, y: 390 }, { x: 660, y: 390 }, { x: 860, y: 390 },
    ],
  };

  const generateObstacles = (l = level) => {
    const baseSpeed = 1.5 + l * 0.8;      // L1≈2.3  L2≈3.1  L3≈3.9
    const layout = OBSTACLE_LAYOUTS[l] || OBSTACLE_LAYOUTS[1];
    return layout.map((pos) => ({
      ...pos,
      startX: pos.x,
      direction: Math.random() < 0.5 ? 1 : -1,
      speed: baseSpeed + Math.random() * 1.5,
      range: 150 + l * 40,               // L1=190  L2=230  L3=270
    }));
  };

  //music mute
  const toggleMute = () => {
    const newMute = !muteRef.current;
    muteRef.current = newMute;
    setMute(newMute);

    if (sceneRef.current?.bgMusic) {
      sceneRef.current.bgMusic.setMute(newMute);
    }
  };


  //Stop screen scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);


  //Obstacles
  useEffect(() => {

    const randomObstacles = generateObstacles(level);
    obstaclesRef.current = randomObstacles;
    setObstacles(randomObstacles);

  }, [level]);

  useEffect(() => {
    if (!started) return;
    timeRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000)
    return () => clearInterval(timeRef.current);
  }, [started]);

  //Phaser audio
  useEffect(() => {
    if (!started) return;

    const config = {
      type: Phaser.AUTO,
      parent: "phaser-c",
      width: 1,
      height: 1,
      scene: {
        preload() {
          this.load.audio("bgMusic", "src/audio/Background.mp3");
          this.load.audio("lossMusic", "src/audio/Loss.mp3");
          this.load.audio("winMusic", "src/audio/Win.mp3")
        },
        create() {
          this.bgMusic = this.sound.add("bgMusic", {
            loop: true,
            volume: 0.5,
          });

          this.lossMusic = this.sound.add("lossMusic", {
            volume: 0.5,
          });
          this.winMusic = this.sound.add("winMusic", {
            volume: 0.6
          });

          this.bgMusic.play();
          sceneRef.current = this;
        },
      },
    };

    gameRef.current = new Phaser.Game(config);

    return () => {
      gameRef.current?.destroy(true);
    };
  }, [started]);


  //Finish Detection
  useEffect(() => {
    if (!started) return;

    const ballRect = {
      left: position.x,
      right: position.x + ball_size,
      top: position.y,
      bottom: position.y + ball_size
    };

    const finishRect = {
      left: finishX,
      right: finishX + finishSize,
      top: finishY,
      bottom: finishY + finishSize
    };

    const win =
      ballRect.left < finishRect.right &&
      ballRect.right > finishRect.left &&
      ballRect.top < finishRect.bottom &&
      ballRect.bottom > finishRect.top;

    if (win && !finishRef.current) {

      finishRef.current = true;

      sceneRef.current?.bgMusic.stop();
      sceneRef.current?.winMusic.play();

      if (level < 3) {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setLevels(`Level ${nextLevel}`);

        //reset ball position
        setPosition({ x: 120, y: 56 });


        setTimeout(() => {
          setLevels("");
          sceneRef.current?.bgMusic.play();
          finishRef.current = false;
        }, 2000);

      } else {
        const finishRun = async () => {
          await saveGameProgress(timer, level, true);
          clearInterval(timeRef.current);
          localStorage.setItem("timer", timer);
          setShowWin(true);
        };

        finishRun();
      }
    }
  }, [position, level, started])

  //Movement
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!started) return;
      if (pauseRef.current) return;

      setPosition((prev) => {
        let { x, y } = prev;

        if (e.key === "ArrowUp") y -= SPEED;
        if (e.key === "ArrowDown") y += SPEED;
        if (e.key === "ArrowLeft") x -= SPEED;
        if (e.key === "ArrowRight") x += SPEED;

        return {
          x: Math.max(120, Math.min(x, w - ball_size - 80)),
          y: Math.max(90, Math.min(y, h - ball_size - 60)),
        };
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [started]);

  //Obstacle movement
  useEffect(() => {
    if (!started) return;

    const interval = setInterval(() => {
      if (pauseRef.current) return;

      obstaclesRef.current = obstaclesRef.current.map(o => {
        let direction = o.direction;
        let newX = o.x + o.speed * o.direction;
        //to reverse when exceed the monvement range
        if (newX > o.startX + o.range || newX < o.startX - o.range) {
          direction = direction * -1;
          newX = o.x + o.speed * direction;
        }

        //game box (inside)
        if (newX < 120 || newX > w - obstacle_size - 80) {
          direction = direction * -1;
          newX = o.x + o.speed * direction;
        }

        return { ...o, x: newX, direction };
      });
      setObstacles([...obstaclesRef.current]);

    }, 60);

    return () => clearInterval(interval);

  }, [started]);

  //Collision
  useEffect(() => {
    if (!started || problem || downRef.current) return;

    const ballRect = {
      left: position.x + 20,
      right: position.x + ball_size - 20,
      top: position.y + 20,
      bottom: position.y + ball_size - 20
    };
    let hit = false;

    for (let o of obstacles) {

      const obstacleRect = {
        left: o.x + 88,
        right: o.x + obstacle_size - 200,
        top: o.y + 60,
        bottom: o.y + obstacle_size - 225
      };
      const overlap =
        ballRect.left < obstacleRect.right &&
        ballRect.right > obstacleRect.left &&
        ballRect.top < obstacleRect.bottom &&
        ballRect.bottom > obstacleRect.top;

      if (overlap) {
        hit = true;
        break;
      }
    }
    if (hit && !collisionRef.current) {
      collisionRef.current = true;
      handleCollision();
    }
    if (!hit) {
      collisionRef.current = false;
    }

  }, [position, obstacles, started]);

  const handleCollision = async () => {
    if (pauseRef.current) return;
    pauseRef.current = true;

    sceneRef.current?.bgMusic.pause();
    sceneRef.current?.lossMusic.play();

    try {
      const data = await getQuestion();
      if (!data || data.length === 0) return;
      const randomIndex = Math.floor(Math.random() * data.length);

      setProblem(data[randomIndex]);
    } catch (error) {
      console.error("Failed to fetch question:", error);
    }
  };


  const handleCorrect = () => {
    setProblem(null);

    pauseRef.current = false;
    collisionRef.current = false;
    downRef.current = true;

    sceneRef.current?.lossMusic.stop();
    sceneRef.current?.bgMusic.resume();

    setPosition(prev => ({
      x: Math.max(prev.x - 250, 120),
      y: prev.y
    }));

    setTimeout(() => {
      downRef.current = false;
    }, 1500);
  };

  const handleWrong = async () => {
    clearInterval(timeRef.current);
    sceneRef.current?.lossMusic.stop();
    localStorage.setItem("timer", timer);
    await saveGameProgress(timer, level, false);
    navigate("/Replay");
  };
  return (

    <div className={`relative min-h-screen w-screen px-3 py-3 font-mono text-center backdrop-blur-sm transition-colors duration-300 ${isDark
      ? 'bg-slate-900/55 shadow-[0_24px_50px_-18px_rgba(15,23,42,0.9)]'
      : 'bg-white/75 shadow-[0_24px_50px_-18px_rgba(15,23,42,0.35)]'
      }`}>
      <div className={`mx-auto flex w-full max-w-[1300px] min-h-18 items-center justify-between gap-4 rounded-2xl border px-4 py-3 backdrop-blur-md shadow-[0_18px_42px_-20px_rgba(14,116,144,0.9)] transition-colors duration-300 ${isDark
        ? 'border-cyan-100/50 bg-gradient-to-r from-slate-900/80 via-slate-800/75 to-cyan-900/70 text-white'
        : 'border-slate-200 bg-gradient-to-r from-slate-100/95 via-cyan-50/95 to-teal-100/95 text-slate-900'
        }`}>
        <div className='flex items-center gap-2'>
          <button
            onClick={toggleMute}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.35)] ${isDark
              ? 'border-cyan-100/40 bg-white/12 hover:bg-white/20'
              : 'border-slate-300 bg-white/80 hover:bg-white'
              }`}
          >
            {mute ? <FaVolumeMute className='text-cyan-200' /> : <FaVolumeUp className='text-cyan-200' />}
            {mute ? 'Unmute' : 'Mute'}
          </button>
          <button
            onClick={toggleTheme}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.35)] ${isDark
              ? 'border-cyan-100/40 bg-white/12 hover:bg-white/20'
              : 'border-slate-300 bg-white/80 hover:bg-white'
              }`}
          >
            {isDark ? <FaSun className='text-amber-300' /> : <FaMoon className='text-indigo-600' />}
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className='flex flex-1 flex-col items-center justify-center gap-2 md:flex-row md:gap-3'>
          {!started ? (
            <button
              onClick={() => {
                localStorage.removeItem("obstacles");

                const newObs = generateObstacles();
                obstaclesRef.current = newObs;
                setObstacles(newObs);

                setTimer(0);
                setStarted(true);
              }}
              className='inline-flex items-center gap-2 rounded-xl border border-cyan-100/50 bg-gradient-to-r from-cyan-400 to-teal-300 px-4 py-2 text-sm font-bold text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(34,211,238,0.4)]'
            >
              <FaPlay />
              Start Game
            </button>
          ) : (
            <span className={`rounded-xl border px-3 py-2 text-xs font-semibold tracking-wide ${isDark
              ? 'border-emerald-200/40 bg-emerald-500/20 text-emerald-100'
              : 'border-emerald-300 bg-emerald-100 text-emerald-700'
              }`}>
              In Progress
            </span>
          )}

          <Link
            to='/User'
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-base font-semibold transition duration-200 hover:-translate-y-0.5 ${isDark
              ? 'border-cyan-100/40 bg-white/12 text-cyan-100 hover:bg-white/20'
              : 'border-slate-300 bg-white/80 text-slate-900 hover:bg-white'
              }`}
          >
            Dashboard
          </Link>

          <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${isDark
            ? 'border-cyan-100/40 bg-white/10'
            : 'border-slate-300 bg-white/80'
            }`}>
            <FaClock className='text-cyan-200' />
            <span>Time: {timer}s</span>
            <span className='opacity-70'>|</span>
            <span>Level: {level}</span>
          </div>

          {levels && (
            <span className={`rounded-xl border px-3 py-2 text-xs font-semibold tracking-wide ${isDark
              ? 'border-cyan-200/45 bg-cyan-500/20 text-cyan-100'
              : 'border-cyan-300 bg-cyan-100 text-cyan-700'
              }`}>
              {levels}
            </span>
          )}
        </div>

        <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${isDark
          ? 'border-cyan-100/35 bg-white/10'
          : 'border-slate-300 bg-white/80'
          }`}>
          <div className='text-left text-xs leading-tight'>
            <p className={`font-semibold ${isDark ? 'text-cyan-100' : 'text-slate-900'}`}>{username || 'Player'}</p>
            <p className={`max-w-[180px] truncate ${isDark ? 'text-cyan-50/90' : 'text-slate-600'}`}>{email || 'No email'}</p>
          </div>
          <button
            onClick={handleLogout}
            className='inline-flex items-center gap-1 rounded-lg border border-rose-200/40 bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-100 transition duration-200 hover:-translate-y-0.5 hover:bg-rose-500/30 hover:shadow-[0_0_14px_rgba(251,113,133,0.35)]'
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>

      <div className='relative mx-auto mt-3 h-[550px] w-[1300px] overflow-hidden'>
        <img
          src={i6}
          style={{
            position: "absolute",
            top: 80,
            left: 124,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i6}
          style={{
            position: "absolute",
            top: 80,
            left: 423,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i6}
          style={{
            position: "absolute",
            top: 80,
            left: 723,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i6}
          style={{
            position: "absolute",
            top: 80,
            left: 943,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i7}
          style={{
            position: "absolute",
            top: 460,
            left: 124,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i7}
          style={{
            position: "absolute",
            top: 460,
            left: 420,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i7}
          style={{
            position: "absolute",
            top: 460,
            left: 720,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i7}
          style={{
            position: "absolute",
            top: 460,
            left: 942,
            width: "300px",
            height: "30px"
          }}
        />
        <img
          src={i4}
          style={{
            position: "absolute",
            top: 110,
            left: 122,
            width: "30px",
            height: "355px"
          }}
        />
        <img
          src={i5}
          style={{
            position: "absolute",
            top: 110,
            left: 1213,
            width: "30px",
            height: "355px"
          }}
        />

        <img
          src={ball}
          ref={ballRef}
          alt="ball"
          className="absolute"
          style={{
            width: ball_size,
            position: 'absolute',
            left: position.x,
            top: position.y,
          }}
        />
        <img
          src={finish}
          alt="finish"
          style={{
            width: 150,
            position: 'absolute',
            left: finishX,
            top: finishY,
          }}
        />
        {/* Obstacles */}
        {obstacles.map((o, i) => (
          <img
            key={i}
            src={obj}
            ref={(el) => (objRef.current[i] = el)}
            style={{
              position: 'absolute',
              width: obstacle_size,
              left: o.x,
              top: o.y,
            }}
          />
        ))}

        {started && problem && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: "1300px",
              height: "550px",
              backgroundColor: "rgba(0,0,0,0.6)",
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 9999,
            }}
          >
            <ProblemDisplay
              questionData={problem}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
            />
          </div>
        )}

        {showWin && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1300px",
              height: "550px",
              backgroundColor: "rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
            }}
          >
            <div
              style={{
                width: "500px",
                height: "460px",
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                border: "1px solid rgba(103, 232, 249, 0.65)",
                borderRadius: "20px",
                boxShadow: "0 25px 60px -20px rgba(14, 116, 144, 0.9)",
                backdropFilter: "blur(10px)",
                color: "#cffafe",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <video
                width="200"
                autoPlay
                controls
              >
                <source src={WinVideo} />
              </video>
              <button
                onClick={() => navigate("/Replay")}
                className="mt-6 cursor-pointer rounded-xl border border-cyan-100 bg-gradient-to-r from-cyan-400 to-teal-300 px-6 py-3 text-xl font-semibold text-slate-900"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      <div id='phaser-c'></div>

    </div>
  );
};

export default Play