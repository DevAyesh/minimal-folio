import { ImageResponse } from "next/og";
import { owner } from "@/data/profile";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        background: "white",
        width: "100%",
        height: "100%",
        padding: 100,
        fontSize: 84,
      }}
    >
      {owner}
      <span style={{ color: "#525252", fontSize: 36 }}>
        Software developer · Sri Lanka
      </span>
    </div>,
  );
}
