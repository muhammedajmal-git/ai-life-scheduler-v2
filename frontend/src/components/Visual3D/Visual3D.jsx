import { useRef, useState } from "react";
import empty3dImg from "../../assets/3d/empty-3d.webp";
import "./Visual3D.css";

/**
 * Tilt3DCard: Subtle interactive CSS 3D depth card on desktop hover.
 * Respects reduced-motion and skips transform calculation on touch/mobile screens.
 */
export function Tilt3DCard({ children, className = "", onClick, style = {}, title }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState("");

  const handleMouseMove = (e) => {
    if (window.innerWidth <= 768) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4.5;
    const rotateY = ((x - centerX) / centerX) * 4.5;

    setTransform(`perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`);
  };

  const handleMouseLeave = () => {
    setTransform("");
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-3d-wrapper ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      title={title}
      style={{ ...style, transform: transform || style.transform }}
    >
      {children}
    </div>
  );
}

/**
 * Icon3D: Layered glassmorphic 3D icon badge.
 */
export function Icon3D({ children, color = "green", size = "md", className = "" }) {
  return (
    <div className={`icon-3d-tile ${color} ${size} ${className}`}>
      {children}
    </div>
  );
}

/**
 * AIOrb3D: Animated spatial CSS 3D orbital AI core.
 */
export function AIOrb3D({ compact = false }) {
  return (
    <div className={`ai-orb-3d-scene ${compact ? "compact" : ""}`} aria-hidden="true">
      <div className="ai-orb-halo" />
      <div className="ai-orb-ring ring-1" />
      <div className="ai-orb-ring ring-2" />
      <div className="ai-orb-sphere" />
      <span className="ai-orb-particle p1" />
      <span className="ai-orb-particle p2" />
      {!compact && <span className="ai-orb-particle p3" />}
    </div>
  );
}

/**
 * EmptyState3D: Modern 3D illustrated empty screen with lazy-loaded WebP asset.
 */
export function EmptyState3D({
  title = "Nothing here yet",
  description = "Add your first entry to begin building momentum.",
  actionLabel,
  onAction,
  imageSrc,
}) {
  return (
    <div className="empty-state-3d">
      <div className="empty-state-3d-visual">
        <img
          src={imageSrc || empty3dImg}
          alt={title}
          loading="lazy"
          decoding="async"
        />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="primary-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
