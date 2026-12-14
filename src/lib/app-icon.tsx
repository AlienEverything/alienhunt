// Shared artwork for the generated app icons: the alien mark on ink.
import { Logo } from "@/components/common/Logo";

export const ICON_BG = "#121316";

/** `scale` < 1 keeps the mark inside the maskable safe zone. */
export function IconArt({ size, scale = 0.94 }: { size: number; scale?: number }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: ICON_BG }}>
      <Logo width={size * scale} height={size * scale} />
    </div>
  );
}
