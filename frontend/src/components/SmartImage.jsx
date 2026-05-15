import { useState } from "react";

export default function SmartImage({
  src,
  alt,
  className = "",
  height = "h-48"
}) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || error) {
    return (
      <div
        className={`w-full ${height} bg-gradient-to-r from-gray-200 to-gray-300 flex items-center justify-center text-gray-500 text-sm rounded-t-2xl`}
      >
        Sin imagen
      </div>
    );
  }

  return (
    <div className={`relative w-full ${height} overflow-hidden rounded-t-2xl`}>
      
      {/* Skeleton mientras carga */}
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-200" />
      )}

      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </div>
  );
}