/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { Star, Trophy, RefreshCcw, Play, Heart, HelpCircle, Info, Circle, Square, Triangle, Hexagon, Octagon, Pentagon } from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";

const PI_DIGITS = "1415926535897932384626433832795028841971693993751058209749445923078";
const MAX_DIGITS = 67;

type GameState = "lobby" | "playing" | "success" | "failure";

const BackgroundGraph = ({ digits }: { digits: string }) => {
  const points = useMemo(() => {
    if (digits.length < 2) return "";
    const vals = digits.split("").map(Number);
    const width = 100;
    const height = 40;
    const step = width / (MAX_DIGITS - 1);
    
    return vals.map((v, i) => `${i * step},${height - (v / 9) * height}`).join(" ");
  }, [digits]);

  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none" viewBox="0 0 100 40" preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke="var(--color-game-secondary)"
        strokeWidth="0.5"
        points={points}
      />
    </svg>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>("lobby");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [options, setOptions] = useState<number[]>([]);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [statusEffect, setStatusEffect] = useState<"success" | "error" | "none">("none");

  const getVisualHint = (digit: string) => {
    const icons: Record<string, any> = {
      "0": <Circle className="w-12 h-12 text-[var(--color-game-accent)]" />,
      "1": <div className="w-2 h-12 bg-[var(--color-game-secondary)] rounded-full" />,
      "2": <div className="flex gap-1"><Circle className="w-6 h-6 text-orange-400" /><Circle className="w-6 h-6 text-orange-400" /></div>,
      "3": <Triangle className="w-12 h-12 text-green-400 fill-current" />,
      "4": <Square className="w-12 h-12 text-blue-400 fill-current" />,
      "5": <Pentagon className="w-12 h-12 text-purple-400 fill-current" />,
      "6": <Hexagon className="w-12 h-12 text-pink-400 fill-current" />,
      "7": <div className="flex flex-wrap w-16 gap-1 justify-center">{[...Array(7)].map((_, i) => <div key={i} className="w-2 h-2 rounded-full bg-[var(--color-game-primary)]" />)}</div>,
      "8": <Octagon className="w-12 h-12 text-yellow-500 fill-current" />,
      "9": <div className="relative w-12 h-12"><Circle className="w-12 h-12 border-4 border-indigo-400" /><div className="absolute top-1/2 left-1/2 w-4 h-4 bg-indigo-400 rounded-full" /></div>
    };
    return icons[digit] || <HelpCircle className="w-12 h-12 opacity-20" />;
  };

  const getIndirectHint = (digit: string) => {
    const hints: Record<string, string[]> = {
      "0": ["아무것도 없는 텅 빈 동그라미예요!", "사탕을 다 먹고 남은 개수는?", "동그란 빵 모양 숫자예요!"],
      "1": ["하나뿐인 소중한 숫자예요!", "길쭉한 연필을 닮았어요.", "모든 숫자의 시작이에요!"],
      "2": ["물 위를 헤엄치는 오리를 닮았어요.", "1 더하기 1은 무엇일까요?", "평화의 상징, 브이(V) 할 때 손가락 개수예요!"],
      "3": ["도토리 세 개! 엉덩이 모양을 닮기도 했어요.", "삼각형의 변은 몇 개일까요?", "아기 돼지 삼형제 할 때 그 숫자예요!"],
      "4": ["의자를 거꾸로 놓은 것 같아요.", "자동차 바퀴는 보통 몇 개일까요?", "사각형의 꼭짓점 개수예요!"],
      "5": ["우리 한쪽 손가락은 모두 몇 개일까요?", "불가사리의 다리 개수예요!", "장갑 한 켤레의 손가락 구멍 개수예요!"],
      "6": ["달팽이 등껍질처럼 돌돌 말려있어요.", "주사위의 가장 큰 눈은 무엇일까요?", "꿀벌의 집, 육각형의 변의 개수예요!"],
      "7": ["행운을 가져다주는 숫자라고 해요!", "무지개 색깔은 모두 몇 가지일까요?", "일주일은 며칠일까요?"],
      "8": ["눈사람이 두 덩어리 있는 모양이에요!", "거미의 다리는 모두 몇 개일까요?", "안경을 세워놓은 것 같아요!"],
      "9": ["머리가 큰 올챙이처럼 생겼어요.", "10이 되기 바로 직전의 숫자예요!", "한 자리 수 중에서 가장 큰 숫자예요!"]
    };
    const digitsHints = hints[digit] || ["비밀 숫자를 맞춰보세요!"];
    return digitsHints[Math.floor(Math.random() * digitsHints.length)];
  };

  const generateOptions = useCallback((correctDigit: number) => {
    const opts = new Set<number>([correctDigit]);
    while (opts.size < 4) {
      opts.add(Math.floor(Math.random() * 10));
    }
    return Array.from(opts).sort(() => Math.random() - 0.5);
  }, []);

  const startGame = () => {
    setGameState("playing");
    setCurrentIndex(0);
    setUserInput("");
    setLives(3);
    setScore(0);
    const firstDigit = parseInt(PI_DIGITS[0]);
    setOptions(generateOptions(firstDigit));
    setStatusEffect("none");
  };

  const handleChoice = (digit: number) => {
    const correctDigit = parseInt(PI_DIGITS[currentIndex]);

    if (digit === correctDigit) {
      const nextIndex = currentIndex + 1;
      setUserInput(prev => prev + digit);
      setScore(prev => prev + 10);
      setStatusEffect("success");
      
      if (nextIndex >= MAX_DIGITS) {
        setGameState("success");
      } else {
        setCurrentIndex(nextIndex);
        setOptions(generateOptions(parseInt(PI_DIGITS[nextIndex])));
      }
      setShowHint(false);
      
      setTimeout(() => setStatusEffect("none"), 500);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      setStatusEffect("error");
      
      if (newLives <= 0) {
        setTimeout(() => setGameState("failure"), 500);
      } else {
        setTimeout(() => setStatusEffect("none"), 500);
      }
    }
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col items-center justify-center p-4 overflow-hidden select-none transition-colors duration-300 ${
      statusEffect === "error" ? "bg-red-50" : "bg-[var(--color-game-bg)]"
    }`}>
      {/* Decorative Circles */}
      <div className="fixed top-[-10%] left-[-10%] w-64 h-64 bg-[var(--color-game-secondary)] opacity-10 rounded-full blur-3xl animate-pulse" />
      <div className="fixed bottom-[-10%] right-[-10%] w-96 h-96 bg-[var(--color-game-primary)] opacity-10 rounded-full blur-3xl animate-pulse" />

      <AnimatePresence mode="wait">
        {gameState === "lobby" && (
          <motion.div 
            key="lobby"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center z-10 max-w-lg"
          >
            <div className="mb-8 w-24 h-24 md:w-32 md:h-32 bg-[var(--color-game-accent)] rounded-full flex items-center justify-center mx-auto shadow-lg border-4 border-white animate-bounce-slow">
              <span className="text-5xl md:text-6xl font-bold text-[var(--color-pi-slate)]">&pi;</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight text-[var(--color-pi-slate)]">
              원주율 탐험대
            </h1>
            <p className="text-lg md:text-xl mb-12 opacity-80 leading-relaxed px-4">
              숫자 나라의 비밀, 원주율(pi)을 찾아 떠나는 여행! <br/>
              얼마나 멀리 갈 수 있을까요?
            </p>
            <button 
              onClick={startGame}
              className="group relative inline-flex items-center gap-3 px-10 py-4 md:px-12 md:py-5 bg-[var(--color-game-primary)] text-white hover:bg-[#ff5252] transition-all rounded-full shadow-xl hover:shadow-2xl active:scale-95"
            >
              <Play className="w-6 h-6 fill-current" />
              <span className="text-xl md:text-2xl font-bold">모험 시작!</span>
            </button>
            <div className="mt-12 flex justify-center gap-6 opacity-40">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4" />
                <span className="text-xs md:text-sm font-medium">난이도: 초등학교</span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                <span className="text-xs md:text-sm font-medium">최대 67자리</span>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === "playing" && (
          <motion.div 
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`w-full max-w-2xl z-10 ${statusEffect === "error" ? "animate-shake" : ""}`}
          >
            {/* Header Stats */}
            <div className="flex justify-between items-center mb-6 px-2">
              <div className="flex gap-1 md:gap-2">
                {[...Array(3)].map((_, i) => (
                  <motion.div 
                    key={i}
                    animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.3 }}
                  >
                    <Heart className={`w-6 h-6 md:w-8 md:h-8 ${i < lives ? "text-[var(--color-game-primary)] fill-current" : "text-gray-300"}`} />
                  </motion.div>
                ))}
              </div>
              <div className="bg-white px-4 py-1 md:px-6 md:py-2 rounded-2xl shadow-sm border-2 border-[var(--color-game-secondary)] flex items-center gap-2 md:gap-3">
                <Star className="w-4 h-4 md:w-5 md:h-5 text-[var(--color-game-accent)] fill-current" />
                <span className="text-xl md:text-2xl font-bold font-mono">{score}</span>
              </div>
            </div>

            {/* Pi Display */}
            <div className={`bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-xl border-4 border-[var(--color-game-secondary)] mb-8 md:mb-12 relative overflow-hidden transition-all duration-300 ${
              statusEffect === "success" ? "animate-flash-success" : ""
            }`}>
              <BackgroundGraph digits={userInput} />
              <div className="flex flex-wrap items-baseline gap-1 md:gap-2 justify-center relative z-10">
                <span className="text-5xl md:text-8xl font-bold text-[var(--color-pi-slate)] opacity-20">3.</span>
                <div className="flex flex-wrap gap-1 md:gap-2 justify-center max-w-full">
                  {userInput.split("").map((digit, i) => (
                    <motion.span 
                      key={i}
                      initial={{ scale: 0, y: 10 }}
                      animate={{ scale: 1, y: 0 }}
                      className="text-2xl md:text-6xl font-bold font-mono text-[var(--color-game-secondary)]"
                    >
                      {digit}
                    </motion.span>
                  ))}
                  <motion.div 
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="w-1 h-8 md:h-16 bg-[var(--color-game-primary)] rounded-full self-center"
                  />
                </div>
              </div>
              
              <div className="mt-4 md:mt-8 text-center relative z-10">
                <span className="text-[10px] md:text-sm font-bold uppercase tracking-widest opacity-40">
                  현재 {currentIndex + 1}번째 자리 도전 중
                </span>
              </div>
            </div>

            {/* Game Options */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 landscape:grid-cols-4 landscape:md:grid-cols-4">
              {options.map((digit) => (
                <motion.button
                  key={digit}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleChoice(digit)}
                  className="bg-white text-3xl md:text-6xl font-bold font-mono py-4 md:py-8 rounded-2xl md:rounded-3xl shadow-lg border-b-4 md:border-b-8 border-[var(--color-game-secondary)] hover:border-b-2 md:hover:border-b-4 hover:translate-y-1 transition-all text-[var(--color-pi-slate)]"
                >
                  {digit}
                </motion.button>
              ))}
            </div>

            {/* Hints Section */}
            <div className="mt-8 md:mt-12 text-center pb-8">
              <button 
                onClick={() => setShowHint(!showHint)}
                className={`inline-flex items-center gap-2 px-5 py-2 md:px-6 md:py-3 rounded-full font-bold text-xs md:text-sm transition-all shadow-md ${
                  showHint 
                    ? "bg-[var(--color-game-primary)] text-white" 
                    : "bg-white text-[var(--color-pi-slate)] opacity-80 hover:opacity-100"
                }`}
              >
                <HelpCircle className="w-4 h-4 md:w-5 md:h-5" />
                {showHint ? "힌트 숨기기" : "수수께끼 힌트 보기"}
              </button>
              
              <AnimatePresence>
                {showHint && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="mt-4 md:mt-6"
                  >
                    <div className="bg-white p-6 md:p-8 rounded-[2rem] border-4 border-[var(--color-game-accent)] shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center gap-4 md:gap-8">
                      <div className="flex-shrink-0 bg-[var(--color-game-bg)] p-4 rounded-3xl">
                        {getVisualHint(PI_DIGITS[currentIndex])}
                      </div>
                      <div className="text-center md:text-left">
                        <p className="text-[10px] md:text-sm font-bold mb-1 text-[var(--color-game-primary)] uppercase tracking-widest">숫자 수수께끼!</p>
                        <h3 className="text-lg md:text-2xl font-bold text-[var(--color-pi-slate)] leading-snug">
                          "{getIndirectHint(PI_DIGITS[currentIndex])}"
                        </h3>
                        <div className="mt-3 flex justify-center md:justify-start gap-2">
                          <Star className="w-3 h-3 text-[var(--color-game-accent)] fill-current" />
                          <span className="text-[10px] font-bold opacity-60">답은 위에 있어요!</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {gameState === "failure" && (
          <motion.div 
            key="failure"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center z-10"
          >
            <div className="mb-8 w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mx-auto opacity-50">
              <RefreshCcw className="w-16 h-16 text-gray-500" />
            </div>
            <h2 className="text-5xl font-bold mb-4 text-[var(--color-pi-slate)]">아쉬워요!</h2>
            <p className="text-xl mb-12 opacity-80">
              {currentIndex}번째 자리까지 탐험했어요. <br/>
              다시 도전해서 더 멀리 가볼까요?
            </p>
            <div className="flex flex-col gap-4">
              <button 
                onClick={startGame}
                className="px-12 py-5 bg-[var(--color-game-primary)] text-white font-bold text-2xl rounded-full shadow-xl hover:shadow-2xl active:scale-95 transition-all"
              >
                다시 모험하기
              </button>
              <button 
                onClick={() => setGameState("lobby")}
                className="text-sm font-bold opacity-40 hover:opacity-100"
              >
                메인으로 돌아가기
              </button>
            </div>
          </motion.div>
        )}

        {gameState === "success" && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center z-10"
          >
            <div className="mb-8 w-40 h-40 bg-[var(--color-game-accent)] rounded-full flex items-center justify-center mx-auto shadow-2xl border-8 border-white animate-bounce-slow">
              <Trophy className="w-20 h-20 text-[var(--color-pi-gold)]" />
            </div>
            <h2 className="text-6xl font-bold mb-4 text-[var(--color-pi-slate)]">대단해요!</h2>
            <p className="text-2xl mb-12 font-bold text-[var(--color-game-secondary)]">
              67자리 원주율 탐험을 완수했습니다! <br/>
              당신은 이제 진정한 수학 박사에요!
            </p>
            <button 
              onClick={() => setGameState("lobby")}
              className="px-12 py-5 bg-[var(--color-game-secondary)] text-white font-bold text-2xl rounded-full shadow-xl hover:shadow-2xl active:scale-95 transition-all"
            >
              처음으로
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

