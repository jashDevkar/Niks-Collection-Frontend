// Colour themes defined in src/index.css. The live site uses the one set on
// <html data-theme="..."> in index.html; the picker (dev only) previews the others.
// Hero backgrounds (styles in index.css). The first is the site's own; the picker previews the rest.
export const heroBackgrounds = [
  { id: "spotlight", name: "Spotlight", note: "Light behind the pieces" },
  { id: "depth", name: "Depth", note: "Light at the top, deep below" },
  { id: "sides", name: "Side glow", note: "Glows from both edges" },
  { id: "surface", name: "Surface light", note: "Soft light from above" },
  { id: "drift", name: "Drifting spot", note: "The earlier look" },
];

export const themes = [
  { id: "peacock", name: "Peacock", note: "Teal & peacock blue", swatches: ["#0d474d", "#0f5a60", "#1d3f73", "#c9962e"] },
  { id: "ocean", name: "Ocean", note: "Teal Ocean palette", swatches: ["#062c30", "#0b6b6e", "#0fa3a8", "#2ed4c7"] },
  { id: "sindoor", name: "Sindoor", note: "Maroon & zari gold", swatches: ["#561327", "#8e1d3b", "#1d4a47", "#c9962e"] },
  { id: "gulabi", name: "Gulabi", note: "Soft rose, light hero", swatches: ["#f7e1e5", "#b42358", "#0e5a61", "#c9962e"] },
  { id: "rani", name: "Rani", note: "The original magenta", swatches: ["#b42358", "#b42358", "#0e5a61", "#c9962e"] },
];
