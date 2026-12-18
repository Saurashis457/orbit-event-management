export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    fontFamily: { sans: ["Outfit", "Inter", "system-ui", "sans-serif"] },
    colors: { ink: "#050505", char: "#111111", card: "#1b1b1e", line: "#2c2c31", mute: "#a0a0a8" },
    backgroundImage: {
      purple: "radial-gradient(60% 55% at 100% 0,#5a1a8acc,transparent),radial-gradient(60% 60% at 0 100%,#8a1148dd,transparent)",
      blue: "radial-gradient(75% 60% at 0 100%,#0b3bd6dd,transparent),radial-gradient(50% 40% at 100% 0,#4a1a7a99,transparent)",
      orange: "radial-gradient(60% 50% at 100% 0,#5a1a8acc,transparent),radial-gradient(55% 55% at 100% 100%,#e07b00,transparent),radial-gradient(50% 45% at 0 100%,#7a1050aa,transparent)",
      ember: "linear-gradient(#ff8a00,#b00000)",
    },
  } },
};
