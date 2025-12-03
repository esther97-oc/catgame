import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Heart, Star, Flag, PlayCircle, ArrowRight, Home } from 'lucide-react';

const MarioCatGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, levelComplete, gameOver
  const [currentLevel, setCurrentLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [time, setTime] = useState(300);
  const [status, setStatus] = useState('');

  const gameRef = useRef({
    cat: null,
    platforms: [],
    enemies: [],
    coins: [],
    powerups: [],
    blocks: [],
    flag: null,
    keys: { left: false, right: false, jump: false },
    camera: { x: 0, y: 0 },
    animationId: null,
    lastTime: 0,
    invincible: false,
    invincibleUntil: 0,
    speedBoost: false,
    speedBoostUntil: 0
  });

  const W = 800;
  const H = 450;
  const gravity = 0.6;
  const friction = 0.85;
  // 關卡設計
  const levels = {
    1: {
      name: '新手村',
      worldWidth: 3000,
      platforms: [
        { x: 0, y: 390, w: 500, h: 60 },
        { x: 600, y: 390, w: 300, h: 60 },
        { x: 1000, y: 390, w: 400, h: 60 },
        { x: 1500, y: 320, w: 200, h: 40 },
        { x: 1800, y: 390, w: 500, h: 60 },
        { x: 2400, y: 390, w: 600, h: 60 }
      ],
      blocks: [
        { x: 300, y: 280, w: 40, h: 40, type: 'coin' },
        { x: 700, y: 260, w: 40, h: 40, type: 'coin' },
        { x: 740, y: 260, w: 40, h: 40, type: 'powerup' },
        { x: 1200, y: 280, w: 40, h: 40, type: 'coin' },
        { x: 2600, y: 280, w: 40, h: 40, type: 'coin' }
      ],
      enemies: [
        { x: 700, y: 340, type: 'slow' },
        { x: 1100, y: 340, type: 'slow' },
        { x: 2000, y: 340, type: 'fast' }
      ],
      coins: [
        { x: 400, y: 300 },
        { x: 450, y: 300 },
        { x: 800, y: 200 },
        { x: 1600, y: 250 },
        { x: 2200, y: 300 },
        { x: 2250, y: 300 },
        { x: 2300, y: 300 }
      ],
      flagX: 2900
    },
    2: {
      name: '跳躍挑戰',
      worldWidth: 3500,
      platforms: [
        { x: 0, y: 390, w: 300, h: 60 },
        { x: 400, y: 350, w: 150, h: 40 },
        { x: 650, y: 310, w: 150, h: 40 },
        { x: 900, y: 270, w: 150, h: 40 },
        { x: 1150, y: 310, w: 150, h: 40 },
        { x: 1400, y: 350, w: 150, h: 40 },
        { x: 1650, y: 390, w: 300, h: 60 },
        { x: 2100, y: 350, w: 200, h: 40 },
        { x: 2450, y: 290, w: 200, h: 40 },
        { x: 2800, y: 390, w: 700, h: 60 }
      ],
      blocks: [
        { x: 500, y: 240, w: 40, h: 40, type: 'coin' },
        { x: 750, y: 200, w: 40, h: 40, type: 'powerup' },
        { x: 1000, y: 160, w: 40, h: 40, type: 'coin' },
        { x: 2200, y: 240, w: 40, h: 40, type: 'coin' },
        { x: 2550, y: 180, w: 40, h: 40, type: 'coin' }
      ],
      enemies: [
        { x: 1750, y: 340, type: 'fast' },
        { x: 2150, y: 300, type: 'slow' },
        { x: 3000, y: 340, type: 'fast' }
      ],
      coins: [
        { x: 450, y: 270 },
        { x: 700, y: 230 },
        { x: 950, y: 190 },
        { x: 1800, y: 300 },
        { x: 2500, y: 210 },
        { x: 3100, y: 300 },
        { x: 3150, y: 300 },
        { x: 3200, y: 300 }
      ],
      flagX: 3400
    },
    3: {
      name: '敵人大軍',
      worldWidth: 4000,
      platforms: [
        { x: 0, y: 390, w: 600, h: 60 },
        { x: 800, y: 390, w: 400, h: 60 },
        { x: 1350, y: 320, w: 250, h: 40 },
        { x: 1750, y: 390, w: 500, h: 60 },
        { x: 2400, y: 350, w: 300, h: 40 },
        { x: 2850, y: 390, w: 1150, h: 60 }
      ],
      blocks: [
        { x: 400, y: 280, w: 40, h: 40, type: 'powerup' },
        { x: 900, y: 280, w: 40, h: 40, type: 'coin' },
        { x: 1450, y: 210, w: 40, h: 40, type: 'coin' },
        { x: 2000, y: 280, w: 40, h: 40, type: 'powerup' },
        { x: 3200, y: 280, w: 40, h: 40, type: 'coin' }
      ],
      enemies: [
        { x: 700, y: 340, type: 'fast' },
        { x: 900, y: 340, type: 'slow' },
        { x: 1100, y: 340, type: 'fast' },
        { x: 1850, y: 340, type: 'fast' },
        { x: 2050, y: 340, type: 'slow' },
        { x: 2500, y: 300, type: 'fast' },
        { x: 3000, y: 340, type: 'fast' },
        { x: 3300, y: 340, type: 'slow' },
        { x: 3600, y: 340, type: 'fast' }
      ],
      coins: [
        { x: 500, y: 300 },
        { x: 1000, y: 200 },
        { x: 1500, y: 240 },
        { x: 2100, y: 200 },
        { x: 2550, y: 270 },
        { x: 3400, y: 300 },
        { x: 3450, y: 300 },
        { x: 3500, y: 300 },
        { x: 3550, y: 300 }
      ],
      flagX: 3900
    }
  };
  // 初始化貓咪
  const createCat = () => ({
    x: 50,
    y: 0,
    w: 40,
    h: 40,
    vx: 0,
    vy: 0,
    speed: 4,
    jumpPower: 12,
    onGround: false
  });

  // 初始化敵人
  const createEnemy = (x, y, type) => ({
    x,
    y,
    w: 35,
    h: 35,
    vx: type === 'fast' ? 2.5 : 1.2,
    direction: 1,
    type
  });

  // 初始化方塊
  const createBlock = (block) => ({
    ...block,
    used: false
  });

  // 初始化金幣
  const createCoin = (coin) => ({
    ...coin,
    collected: false
  });

  // 初始化遊戲
  const startLevel = (level) => {
    const data = levels[level];
    gameRef.current.cat = createCat();
    gameRef.current.platforms = data.platforms.map((p) => ({ ...p }));
    gameRef.current.enemies = data.enemies.map((e) => createEnemy(e.x, e.y, e.type));
    gameRef.current.coins = data.coins.map((c) => createCoin(c));
    gameRef.current.blocks = data.blocks.map((b) => createBlock(b));
    gameRef.current.flag = { x: data.flagX, y: 330, w: 20, h: 60 };
    gameRef.current.camera.x = 0;
    setTime(300);
    setStatus('');
  };

  // 死亡 & 回到關卡開頭
  const resetCat = () => {
    setLives((l) => l - 1);
    gameRef.current.cat = createCat();
    gameRef.current.camera.x = 0;

    if (lives - 1 <= 0) {
      setGameState('gameOver');
    }
  };
  // 碰撞判定
  const isColliding = (a, b) => {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  };

  // 遊戲主更新邏輯
  const updateGame = (now) => {
    const { cat, platforms, enemies, coins, blocks, flag, camera, keys } = gameRef.current;
    const level = levels[currentLevel];

    if (!cat) return;

    // 水平移動
    if (keys.left) {
      cat.vx = -cat.speed;
    } else if (keys.right) {
      cat.vx = cat.speed;
    } else {
      cat.vx *= friction;
      if (Math.abs(cat.vx) < 0.1) cat.vx = 0;
    }

    // 跳躍
    if (keys.jump && cat.onGround) {
      cat.vy = -cat.jumpPower;
      cat.onGround = false;
    }

    // 重力
    cat.vy += gravity;
    if (cat.vy > 12) cat.vy = 12;

    // 位置更新
    cat.x += cat.vx;
    cat.y += cat.vy;

    // 邊界限制（世界寬度）
    if (cat.x < 0) cat.x = 0;
    if (cat.x + cat.w > level.worldWidth) cat.x = level.worldWidth - cat.w;

    // 平台碰撞（只做腳踩在平台上）
    cat.onGround = false;
    for (const p of platforms) {
      if (isColliding(cat, p)) {
        // 從上方落下
        if (cat.vy >= 0 && cat.y + cat.h - cat.vy <= p.y + 5) {
          cat.y = p.y - cat.h;
          cat.vy = 0;
          cat.onGround = true;
        }
      }
    }

    // 掉到畫面外就算死亡
    if (cat.y > H + 100) {
      resetCat();
      return;
    }

    // 敵人移動 & 碰撞
    for (const e of enemies) {
      e.x += e.vx * e.direction;

      // 簡單左右移動邏輯：超出平台或邊界就反向
      if (e.x < 0 || e.x + e.w > level.worldWidth) {
        e.direction *= -1;
      }

      // 被貓咪踩扁
      if (isColliding(cat, e)) {
        if (cat.vy > 0 && cat.y + cat.h - 10 <= e.y) {
          // 從上方撞到敵人 → 踩扁
          e.y = H + 999; // 簡單移出畫面
          cat.vy = -8;
          setScore((s) => s + 10);
          setStatus('踩扁敵人 +10 分！');
        } else {
          // 被敵人側面撞到
          resetCat();
          return;
        }
      }
    }

    // 金幣收集
    for (const c of coins) {
      if (!c.collected && isColliding(cat, { x: c.x, y: c.y, w: 30, h: 30 })) {
        c.collected = true;
        setCoins((n) => n + 1);
        setScore((s) => s + 5);
        setStatus('撿到金幣 +5 分！');
      }
    }

    // 方塊撞擊（從下往上撞）
    for (const b of blocks) {
      if (b.used) continue;

      const blockBox = { x: b.x, y: b.y, w: b.w, h: b.h };

      if (isColliding(cat, blockBox)) {
        // 從下方撞到方塊
        if (cat.vy < 0 && cat.y > b.y) {
          b.used = true;
          cat.vy = 0;

          if (b.type === 'coin') {
            setCoins((n) => n + 1);
            setScore((s) => s + 5);
            setStatus('方塊裡掉出金幣！');
          } else if (b.type === 'powerup') {
            // 簡單的加分道具
            setScore((s) => s + 20);
            setStatus('取得道具！加分～');
          }
        }
      }
    }

    // 終點旗子判定
    if (flag && isColliding(cat, flag)) {
      // 避免重複觸發
      setGameState('levelComplete');
      setScore((s) => s + time * 2 + 50); // 時間加成 + 固定加分
      setStatus('過關！時間轉成獎勵分！');
      return;
    }

    // 相機跟隨
    camera.x = cat.x - W / 2;
    if (camera.x < 0) camera.x = 0;
    if (camera.x > level.worldWidth - W) camera.x = level.worldWidth - W;
  };

  // React 生命週期：當遊戲進入 playing 狀態時啟動
  useEffect(() => {
    if (gameState !== 'playing') return;

    // 初始化關卡
    startLevel(currentLevel);

    const handleKeyDown = (e) => {
      const keys = gameRef.current.keys;
      if (e.code === 'ArrowLeft') keys.left = true;
      if (e.code === 'ArrowRight') keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'Space') {
        e.preventDefault();
        keys.jump = true;
      }
    };

    const handleKeyUp = (e) => {
      const keys = gameRef.current.keys;
      if (e.code === 'ArrowLeft') keys.left = false;
      if (e.code === 'ArrowRight') keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'Space') keys.jump = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // 倒數計時
    const timer = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          resetCat();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearInterval(timer);
    };
  }, [gameState, currentLevel]);
  // 畫面：背景
  const drawBackground = (ctx) => {
    // 天空漸層
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, '#3b82f6');
    gradient.addColorStop(1, '#60a5fa');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // 雲朵（隨相機位置捲動）
    const { camera } = gameRef.current;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 6; i++) {
      const cloudX = (i * 600 - camera.x * 0.3) % (W + 200);
      const baseY = 60 + i * 30;
      ctx.beginPath();
      ctx.arc(cloudX, baseY, 35, 0, Math.PI * 2);
      ctx.arc(cloudX + 30, baseY + 5, 40, 0, Math.PI * 2);
      ctx.arc(cloudX + 70, baseY, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // 地板（簡單一條綠色地面）
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, H - 40, W, 40);
  };

  // 畫面：平台 / 方塊 / 金幣 / 敵人 / 旗子
  const drawLevel = (ctx) => {
    const { platforms, enemies, coins, blocks, flag, camera } = gameRef.current;

    // 平台
    ctx.fillStyle = '#10b981';
    for (const p of platforms) {
      const drawX = p.x - camera.x;
      ctx.fillRect(drawX, p.y, p.w, p.h);

      // 簡單平台紋理
      ctx.fillStyle = '#059669';
      for (let i = 0; i < p.w; i += 40) {
        ctx.fillRect(drawX + i, p.y, 3, p.h);
      }
      ctx.fillStyle = '#10b981';
    }

    // 方塊
    for (const b of blocks) {
      if (b.used) continue;
      const drawX = b.x - camera.x;

      ctx.fillStyle = b.type === 'coin' ? '#fbbf24' : '#ec4899';
      ctx.fillRect(drawX, b.y, b.w, b.h);

      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, b.y, b.w, b.h);

      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = 'bold 18px Arial';
      ctx.fillText(b.type === 'coin' ? '?' : '!', drawX + 12, b.y + 26);
    }

    // 金幣
    for (const c of coins) {
      if (c.collected) continue;
      const centerX = c.x - camera.x + 15;
      const centerY = c.y + 15;

      ctx.beginPath();
      ctx.fillStyle = '#fbbf24';
      ctx.arc(centerX, centerY, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = '#f59e0b';
      ctx.arc(centerX, centerY, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // 敵人
    for (const e of enemies) {
      const drawX = e.x - camera.x;

      ctx.fillStyle = e.type === 'fast' ? '#ef4444' : '#8b5cf6';
      ctx.fillRect(drawX, e.y, e.w, e.h);

      // 眼睛
      ctx.fillStyle = '#fff';
      ctx.fillRect(drawX + 7, e.y + 9, 8, 8);
      ctx.fillRect(drawX + 20, e.y + 9, 8, 8);
      ctx.fillStyle = '#000';
      ctx.fillRect(drawX + 9, e.y + 11, 4, 4);
      ctx.fillRect(drawX + 22, e.y + 11, 4, 4);
    }

    // 終點旗子
    if (flag) {
      const drawX = flag.x - camera.x;
      // 旗桿
      ctx.fillStyle = '#78716c';
      ctx.fillRect(drawX + flag.w / 2 - 2, flag.y - flag.h, 4, flag.h);

      // 旗子布
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(drawX + flag.w / 2 + 2, flag.y - flag.h + 10);
      ctx.lineTo(drawX + flag.w / 2 + 60, flag.y - flag.h + 25);
      ctx.lineTo(drawX + flag.w / 2 + 2, flag.y - flag.h + 40);
      ctx.closePath();
      ctx.fill();
    }
  };

  // 畫面：貓咪
  const drawCat = (ctx) => {
    const { cat, camera } = gameRef.current;
    if (!cat) return;

    const x = cat.x - camera.x;
    const y = cat.y;
    const w = cat.w;
    const h = cat.h;

    // 身體
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x, y, w, h);

    // 耳朵
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y);
    ctx.lineTo(x + w * 0.4, y - h * 0.3);
    ctx.lineTo(x + w * 0.5, y);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + w * 0.8, y);
    ctx.lineTo(x + w * 0.6, y - h * 0.3);
    ctx.lineTo(x + w * 0.5, y);
    ctx.closePath();
    ctx.fill();

    // 眼睛
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y + h * 0.4, 3, 0, Math.PI * 2);
    ctx.arc(x + w * 0.65, y + h * 0.4, 3, 0, Math.PI * 2);
    ctx.fill();

    // 簡單的嘴巴
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.6, 5, 0, Math.PI);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  // 啟動 Canvas 遊戲迴圈
  const startGameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const loop = (now) => {
      if (gameState !== 'playing') return;

      updateGame(now || performance.now());

      ctx.clearRect(0, 0, W, H);
      drawBackground(ctx);
      drawLevel(ctx);
      drawCat(ctx);

      gameRef.current.animationId = requestAnimationFrame(loop);
    };

    loop();
  };

  // 這個 effect 專門啟動 / 停止畫面繪製
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      return;
    }

    startGameLoop();

    return () => {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
    };
  }, [gameState, currentLevel]);
  // ---- 狀態切換用的函式們 ----
  const startGame = () => {
    setScore(0);
    setCoins(0);
    setLives(3);
    setCurrentLevel(1);
    setGameState('playing');
  };

  const nextLevel = () => {
    if (currentLevel < 3) {
      setCurrentLevel((lv) => lv + 1);
      setGameState('playing');
    } else {
      // 全部通關後回主選單
      setStatus('恭喜通關所有關卡！');
      setGameState('menu');
    }
  };

  const retryLevel = () => {
    setLives(3);
    setGameState('playing');
  };

  const backToMenu = () => {
    setGameState('menu');
    setCurrentLevel(1);
    setLives(3);
    setScore(0);
    setCoins(0);
    setTime(300);
    setStatus('');
  };

  // ---- 畫面渲染（依 gameState 顯示不同 UI） ----

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl w-full text-center">
          <h1 className="text-5xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-3">
            <Star className="w-12 h-12 text-yellow-500" />
            貓咪超級闖關
          </h1>
          <p className="text-xl text-gray-600 mb-8">馬力歐風格平台跳躍遊戲</p>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">遊戲說明</h2>
            <div className="text-left text-gray-700 space-y-2">
              <p>🎮 <strong>控制：</strong>← → 移動，↑ 或 空白鍵 跳躍</p>
              <p>🏁 <strong>目標：</strong>收集金幣，避開敵人，到達終點旗幟</p>
              <p>👾 <strong>敵人：</strong>從上方踩扁可消滅，側面碰到會失去生命</p>
              <p>📦 <strong>方塊：</strong>從下方撞擊可獲得金幣或道具</p>
              <p>⭐ <strong>關卡：</strong>共 3 個關卡，難度逐漸提升</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-green-100 rounded-xl p-4">
              <div className="text-3xl mb-2">🏆</div>
              <div className="font-bold text-gray-800">關卡 1</div>
              <div className="text-sm text-gray-600">新手村</div>
            </div>
            <div className="bg-yellow-100 rounded-xl p-4">
              <div className="text-3xl mb-2">🔥</div>
              <div className="font-bold text-gray-800">關卡 2</div>
              <div className="text-sm text-gray-600">跳躍挑戰</div>
            </div>
            <div className="bg-red-100 rounded-xl p-4">
              <div className="text-3xl mb-2">⚡</div>
              <div className="font-bold text-gray-800">關卡 3</div>
              <div className="text-sm text-gray-600">敵人大軍</div>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-5 rounded-2xl font-bold text-2xl hover:from-green-600 hover:to-emerald-700 transition transform hover:scale-105 shadow-xl flex items-center justify-center gap-3"
          >
            <PlayCircle className="w-8 h-8" />
            開始遊戲
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'levelComplete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 via-emerald-500 to-teal-500 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-lg w-full text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">關卡完成！</h1>
          <p className="text-xl text-gray-600 mb-8">
            {currentLevel < 3 ? '準備好挑戰下一關了嗎？' : '恭喜通關所有關卡！'}
          </p>

          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-6 mb-8 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">分數：</span>
              <span className="text-2xl font-bold text-orange-600">{score}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">金幣：</span>
              <span className="text-2xl font-bold text-yellow-600">{coins}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">剩餘時間：</span>
              <span className="text-2xl font-bold text-blue-600">{time}s</span>
            </div>
          </div>

          <div className="space-y-3">
            {currentLevel < 3 ? (
              <button
                onClick={nextLevel}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold text-xl hover:from-green-600 hover:to-emerald-700 transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
              >
                下一關
                <ArrowRight className="w-6 h-6" />
              </button>
            ) : (
              <button
                onClick={backToMenu}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 rounded-2xl font-bold text-xl hover:from-purple-600 hover:to-pink-700 transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
              >
                <Trophy className="w-6 h-6" />
                完美通關！
              </button>
            )}

            <button
              onClick={backToMenu}
              className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-300 transition flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              回到主選單
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-400 via-orange-500 to-yellow-500 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-lg w-full text-center">
          <div className="text-6xl mb-6">😿</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">遊戲結束</h1>
          <p className="text-xl text-gray-600 mb-8">生命值歸零了！</p>

          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-6 mb-8 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">最終分數：</span>
              <span className="text-2xl font-bold text-red-600">{score}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">收集金幣：</span>
              <span className="text-2xl font-bold text-yellow-600">{coins}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-semibold">挑戰關卡：</span>
              <span className="text-2xl font-bold text-blue-600">{currentLevel}</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={retryLevel}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-2xl font-bold text-xl hover:from-orange-600 hover:to-red-700 transition transform hover:scale-105 shadow-lg"
            >
              重新挑戰
            </button>

            <button
              onClick={backToMenu}
              className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-300 transition flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              回到主選單
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 遊戲中畫面
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rounded-2xl shadow-2xl bg-black"
        />

        {/* HUD */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 space-y-1">
            <div className="flex items-center gap-2 text-white">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <span className="font-bold">{score}</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <span className="text-2xl">🪙</span>
              <span className="font-bold">{coins}</span>
            </div>
          </div>

          <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
            <div className="text-white font-bold mb-1">關卡 {currentLevel}</div>
            <div className="text-yellow-400 text-sm">{levels[currentLevel].name}</div>
          </div>

          <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 space-y-1">
            <div className="flex items-center gap-2 text-white">
              <Heart className="w-5 h-5 text-red-500" />
              <span className="font-bold">× {lives}</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <span className="text-xl">⏱</span>
              <span className="font-bold">{time}s</span>
            </div>
          </div>
        </div>

        {/* 狀態訊息 */}
        {status && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm rounded-full px-6 py-2 text-white font-semibold text-sm whitespace-nowrap">
            {status}
          </div>
        )}

        {/* 操作提示 */}
        <div className="absolute bottom-4 left-4 right-4 text-center">
          <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 text-white text-xs opacity-75">
            ← → 移動 · ↑ / 空白鍵 跳躍 · 踩扁敵人 · 撞擊方塊 · 到達旗幟過關
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarioCatGame;
