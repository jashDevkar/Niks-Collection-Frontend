// Maps a `type` in src/data/home.js to the component that renders it.
// To add a new kind of section: build the component, register it here, then add an entry to homeSections.
import Hero from "./Hero.jsx";
import Ribbon from "./Ribbon.jsx";
import CollectionTiles from "./CollectionTiles.jsx";
import FeaturedPieces from "./FeaturedPieces.jsx";
import Process from "./Process.jsx";
import Feature from "./Feature.jsx";

export const sectionComponents = {
  hero: Hero,
  ribbon: Ribbon,
  collections: CollectionTiles,
  featured: FeaturedPieces,
  process: Process,
  feature: Feature,
};
