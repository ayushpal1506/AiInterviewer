import { useRef, useEffect } from 'react';

export default function VoiceVisualizer({ isActive, mode = 'idle' }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = 200;
      }
    };

    resizeCanvas();

    const resizeObserver = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const drawIdle = (ctx, w, h, t) => {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(100,116,139,0.5)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin(x * 0.02 + t * 0.02) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const drawListening = (ctx, w, h, t) => {
      const waves = [
        { freq: 0.025, amp: 25, speed: 0.04, opacity: 0.6 },
        { freq: 0.03, amp: 30, speed: 0.05, opacity: 0.4, phase: 1 },
        { freq: 0.02, amp: 35, speed: 0.03, opacity: 0.25, phase: 2.5 },
      ];
      waves.forEach((wave) => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(34,197,94,${wave.opacity})`;
        ctx.lineWidth = 2.5;
        for (let x = 0; x < w; x++) {
          const y =
            h / 2 +
            Math.sin(x * wave.freq + t * wave.speed + (wave.phase || 0)) * wave.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    };

    const drawThinking = (ctx, w, h, t) => {
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < 5; i++) {
        const baseRadius = 20 + i * 18;
        const pulse = Math.sin(t * 0.04 + i * 1.2) * 8;
        const radius = baseRadius + pulse;
        const opacity = Math.max(0, 0.6 - i * 0.12 + Math.sin(t * 0.03 + i) * 0.1);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245,158,11,${opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    const drawSpeaking = (ctx, w, h, t) => {
      const waves = [
        { freq: 0.03, amp: 30, speed: 0.07, color: 'rgba(6,182,212,' },
        { freq: 0.025, amp: 40, speed: 0.06, color: 'rgba(99,102,241,', phase: 0.8 },
        { freq: 0.035, amp: 35, speed: 0.08, color: 'rgba(168,85,247,', phase: 1.6 },
        { freq: 0.02, amp: 50, speed: 0.05, color: 'rgba(139,92,246,', phase: 2.4 },
      ];
      waves.forEach((wave) => {
        // Glow pass
        ctx.save();
        ctx.filter = 'blur(4px)';
        ctx.beginPath();
        ctx.strokeStyle = wave.color + '0.2)';
        ctx.lineWidth = 6;
        for (let x = 0; x < w; x++) {
          const y =
            h / 2 +
            Math.sin(x * wave.freq + t * wave.speed + (wave.phase || 0)) * wave.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Main pass
        ctx.beginPath();
        ctx.strokeStyle = wave.color + '0.7)';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < w; x++) {
          const y =
            h / 2 +
            Math.sin(x * wave.freq + t * wave.speed + (wave.phase || 0)) * wave.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    };

    const animate = () => {
      timeRef.current += 1;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      switch (mode) {
        case 'listening':
          drawListening(ctx, w, h, timeRef.current);
          break;
        case 'thinking':
          drawThinking(ctx, w, h, timeRef.current);
          break;
        case 'speaking':
          drawSpeaking(ctx, w, h, timeRef.current);
          break;
        case 'idle':
        default:
          drawIdle(ctx, w, h, timeRef.current);
          break;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      resizeObserver.disconnect();
    };
  }, [mode, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="voice-visualizer-canvas"
      style={{ width: '100%', height: '200px', display: 'block' }}
    />
  );
}
