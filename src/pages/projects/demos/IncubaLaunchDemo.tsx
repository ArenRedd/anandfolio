import { CHROME_BAR_STYLE, MONO_FONT, TEXT_MUTED } from "@/constants/theme";
import type { ProjectDemoProps } from "./demoRegistry";

const CAP_STYLE: React.CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 11,
   color: TEXT_MUTED,
};

const IncubaLaunchDemo = ({ accent, isMobile }: ProjectDemoProps) => (
   <div
      style={{
         borderRadius: 12,
         overflow: "hidden",
         border: "1px solid rgb(var(--ch-white) / 0.1)",
         background: "#0e1116",
      }}
   >
      <div
         style={{
            ...CHROME_BAR_STYLE,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
         }}
      >
         <span style={{ ...CAP_STYLE, color: accent }}>
            incubahub-launch.mp4
         </span>
         <span style={CAP_STYLE}>
            {isMobile ? "1080p · 64s" : "1920x1080 · 30fps · 64s"}
         </span>
      </div>
      <video
         controls
         preload="metadata"
         playsInline
         poster="/videos/incubahub-launch-poster.jpg"
         aria-label="IncubaHub product launch demo video"
         style={{
            display: "block",
            width: "100%",
            aspectRatio: "16 / 9",
            background: "#090b0f",
         }}
      >
         <source src="/videos/incubahub-launch.mp4" type="video/mp4" />
         <track
            kind="captions"
            src="/videos/incubahub-launch.vtt"
            srcLang="en"
            label="English"
            default
         />
      </video>
   </div>
);

export default IncubaLaunchDemo;
