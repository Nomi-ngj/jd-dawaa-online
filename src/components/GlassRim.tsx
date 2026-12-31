"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Put inside a piece of clear glass. Its rim bends what lies behind it, like a real slab: a small picture tells the browser how far to
 * shift each point (red = sideways, green = up/down, grey = not at all). Only Chrome and Edge can do that behind an
 * element; Safari and Firefox show plain frosted glass.
 * The parent's CSS uses it through var(--bend).
 */
export function GlassRim({ id, radius = 36, rim = 30, strength = 90 }: { id: string; radius?: number; rim?: number; strength?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [map, setMap] = useState<{ w: number; h: number; src: string } | null>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el || !("userAgentData" in navigator)) return;
    const draw = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      if (!g) return;
      const img = g.createImageData(w, h);
      const r = Math.min(radius, h / 2);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          // distance to the edge of a rounded rectangle, and the direction straight out of it
          const px = x + 0.5 - w / 2;
          const py = y + 0.5 - h / 2;
          const qx = Math.abs(px) - (w / 2 - r);
          const qy = Math.abs(py) - (h / 2 - r);
          const ox = Math.max(qx, 0);
          const oy = Math.max(qy, 0);
          const len = Math.hypot(ox, oy);
          const depth = r - len - Math.min(Math.max(qx, qy), 0);
          let nx = 0;
          let ny = 0;
          if (len > 0) {
            nx = ox / len;
            ny = oy / len;
          } else if (qx > qy) nx = 1;
          else ny = 1;
          const bend = depth < rim ? (1 - Math.max(depth, 0) / rim) ** 2 : 0;
          const i = (y * w + x) * 4;
          img.data[i] = 128 - 127 * bend * nx * Math.sign(px);
          img.data[i + 1] = 128 - 127 * bend * ny * Math.sign(py);
          img.data[i + 2] = 128;
          img.data[i + 3] = 255;
        }
      g.putImageData(img, 0, 0);
      setMap({ w, h, src: c.toDataURL() });
      el.style.setProperty("--bend", `url(#${id})`);
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => {
      ro.disconnect();
      el.style.removeProperty("--bend");
    };
  }, [id, radius, rim]);
  return (
    <svg ref={ref} width="0" height="0" className="absolute" aria-hidden>
      {map ? (
        <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage href={map.src} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ) : null}
    </svg>
  );
}
