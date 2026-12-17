export const COLOR_HEX = {
  green: "#1d7f4a",
  yellow: "#e2a400",
  red: "#c23b2e",
  grey: "#5f6e75"
};


export const VERDICT_LABELS = {
  green: { label: "GREEN - SAFE TO DRINK", advice: "Water looks safe to drink based on recent checks." },
  yellow: { label: "YELLOW - BE CAREFUL", advice: "Boil or filter water before drinking and watch for changes." },
  red: { label: "RED - DO NOT DRINK", advice: "Do not drink this water. Use another safe source." },
  grey: { label: "GREY - NOT TESTED RECENTLY", advice: "No recent test in 30 days. Treat with care until checked." }
};


export function speakSelectedVerdict(source) {
  if (!source || !window.speechSynthesis) return;
  const v = VERDICT_LABELS[source.shownColor || "grey"] || VERDICT_LABELS.grey;
  const utter = new SpeechSynthesisUtterance(`${source.name}. ${v.label}. ${v.advice}`);
  utter.lang = "en-IN";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}
