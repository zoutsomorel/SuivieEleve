import React, { useEffect, useState } from "react";

interface LoaderSuccessProps {
  size?: number; // taille du cercle
  strokeWidth?: number; // épaisseur du cercle
  duration?: number; // durée de l'animation en ms
}

export default function LoaderSuccess({
  size = 80,
  strokeWidth = 6,
  duration = 500,
}: LoaderSuccessProps) {
  const [progress, setProgress] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let start: number | null = null;

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const percentage = Math.min(elapsed / duration, 1);
      setProgress(percentage);

      if (elapsed < duration) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [duration]);

  return (
    <div className="flex items-center justify-center relative">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Cercle de fond gris clair */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#d1d5db"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Cercle animé vert léger */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#86efac"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.3s" }}
        />
      </svg>

      {/* Symbole SVG ✓ animé au centre */}
      <svg
        className="absolute"
        width={size / 2}
        height={size / 2}
        viewBox="0 0 52 52"
        fill="none"
        style={{
          transform: `scale(${progress})`,
          transition: "transform 0.3s",
        }}
      >
        {/* Cercle intérieur pour l’effet */}
        <circle
          cx="26"
          cy="26"
          r="25"
          stroke="#22c55e"
          strokeWidth="2"
          fill="none"
          strokeDasharray="157"
          strokeDashoffset={157 * (1 - progress)}
        />
        {/* Check path */}
        <path
          d="M14 27 L22 34 L38 18"
          stroke="#22c55e"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="40"
          strokeDashoffset={40 * (1 - progress)}
        />
      </svg>
    </div>
  );
}
