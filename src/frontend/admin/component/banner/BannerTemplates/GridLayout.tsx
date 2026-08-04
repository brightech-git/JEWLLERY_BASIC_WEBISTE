// ─── layouts.ts ───────────────────────────────────────────────────────────────
// All grid layout definitions. Max image count = 6.
// cellAreas[i] = grid-area assigned to items[i].
// diagram   = 2-D array used by LayoutPicker to render a visual preview.

export type GridLayoutType =
  | "1"
  | "1:1"
  | "1:1:1"
  | "1:2"
  | "2:1"
  | "1:1:1:1"
  | "2:2"
  | "1:3"
  | "3:1"
  | "1:1:2"
  | "2:1:1"
  | "1:2:1"
  | "2:3"
  | "3:2"
  | "2:2:2"
  | "3:3"
  | "1:1:1:1:1:1"
  | "2:2:1:1"
  | "1:1:2:2"
  | "3:2:1"
  | "1:2:3"
  | "2:1:3";

export interface LayoutDef {
  slots: number;
  columns: string;
  rows: string;
  areas: string;
  cellAreas: string[];
  diagram: string[][];
}

export const LAYOUTS: Record<GridLayoutType, LayoutDef> = {

  // ── 1 image ──────────────────────────────────────────────────────────────
  "1": {
    slots: 1,
    columns: "1fr",
    rows: "1fr",
    areas: `"a"`,
    cellAreas: ["a"],
    diagram: [["a"]],
  },

  // ── 2 images ─────────────────────────────────────────────────────────────
  "1:1": {
    slots: 2,
    columns: "1fr 1fr",
    rows: "1fr",
    areas: `"a b"`,
    cellAreas: ["a", "b"],
    diagram: [["a", "b"]],
  },

  // ── 3 images ─────────────────────────────────────────────────────────────
  "1:1:1": {
    slots: 3,
    columns: "1fr 1fr 1fr",
    rows: "1fr",
    areas: `"a b c"`,
    cellAreas: ["a", "b", "c"],
    diagram: [["a", "b", "c"]],
  },
  // left tall | right 2 stacked
  //  a  b
  //  a  c
  "1:2": {
    slots: 3,
    columns: "1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b" "a c"`,
    cellAreas: ["a", "b", "c"],
    diagram: [["a","b"],["a","c"]],
  },
  // left 2 stacked | right tall
  //  a  c
  //  b  c
  "2:1": {
    slots: 3,
    columns: "1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a c" "b c"`,
    cellAreas: ["a", "b", "c"],
    diagram: [["a","c"],["b","c"]],
  },

  // ── 4 images ─────────────────────────────────────────────────────────────
  "1:1:1:1": {
    slots: 4,
    columns: "1fr 1fr 1fr 1fr",
    rows: "1fr",
    areas: `"a b c d"`,
    cellAreas: ["a", "b", "c", "d"],
    diagram: [["a","b","c","d"]],
  },
  // 2×2
  "2:2": {
    slots: 4,
    columns: "1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b" "c d"`,
    cellAreas: ["a", "b", "c", "d"],
    diagram: [["a","b"],["c","d"]],
  },
  // left full tall | right 3 stacked
  //  a  b
  //  a  c
  //  a  d
  "1:3": {
    slots: 4,
    columns: "1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a b" "a c" "a d"`,
    cellAreas: ["a", "b", "c", "d"],
    diagram: [["a","b"],["a","c"],["a","d"]],
  },
  // left 3 stacked | right full tall
  //  a  d
  //  b  d
  //  c  d
  "3:1": {
    slots: 4,
    columns: "1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a d" "b d" "c d"`,
    cellAreas: ["a", "b", "c", "d"],
    diagram: [["a","d"],["b","d"],["c","d"]],
  },
  // 3 cols, col3 full tall — 5 images
  //  a  b  c
  //  d  e  c
  "1:1:2": {
    slots: 5,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b c" "d e c"`,
    cellAreas: ["a", "b", "c", "d", "e"],
    diagram: [["a","b","c"],["d","e","c"]],
  },
  // col1 full tall — 5 images
  //  a  b  c
  //  a  d  e
  "2:1:1": {
    slots: 5,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b c" "a d e"`,
    cellAreas: ["a", "b", "c", "d", "e"],
    diagram: [["a","b","c"],["a","d","e"]],
  },
  // col2 full tall — 5 images
  //  a  b  c
  //  d  b  e
  "1:2:1": {
    slots: 5,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b c" "d b e"`,
    cellAreas: ["a", "b", "c", "d", "e"],
    diagram: [["a","b","c"],["d","b","e"]],
  },

  // ── 5 images ─────────────────────────────────────────────────────────────
  // 2 cols × 3 rows, left spans rows 1-2
  //  a  b
  //  a  c
  //  d  e
  "2:3": {
    slots: 5,
    columns: "1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a b" "a c" "d e"`,
    cellAreas: ["a", "b", "c", "d", "e"],
    diagram: [["a","b"],["a","c"],["d","e"]],
  },
  // mirror — right spans rows 1-2
  //  a  d
  //  b  d
  //  c  e
  "3:2": {
    slots: 5,
    columns: "1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a d" "b d" "c e"`,
    cellAreas: ["a", "b", "c", "d", "e"],
    diagram: [["a","d"],["b","d"],["c","e"]],
  },

  // ── 6 images ─────────────────────────────────────────────────────────────
  // 3 cols × 2 rows
  "2:2:2": {
    slots: 6,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr",
    areas: `"a b c" "d e f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c"],["d","e","f"]],
  },
  // 2 cols × 3 rows
  "3:3": {
    slots: 6,
    columns: "1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a b" "c d" "e f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b"],["c","d"],["e","f"]],
  },
  // 6 equal cols
  "1:1:1:1:1:1": {
    slots: 6,
    columns: "1fr 1fr 1fr 1fr 1fr 1fr",
    rows: "1fr",
    areas: `"a b c d e f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c","d","e","f"]],
  },
  // top 2 wide | bottom 4 small
  //  a  a  b  b
  //  a  a  b  b
  //  c  d  e  f
  "2:2:1:1": {
    slots: 6,
    columns: "1fr 1fr 1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a a b b" "a a b b" "c d e f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","a","b","b"],["a","a","b","b"],["c","d","e","f"]],
  },
  // top 4 small | bottom 2 wide
  //  a  b  c  d
  //  e  e  f  f
  //  e  e  f  f
  "1:1:2:2": {
    slots: 6,
    columns: "1fr 1fr 1fr 1fr",
    rows: "1fr 1fr 1fr",
    areas: `"a b c d" "e e f f" "e e f f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c","d"],["e","e","f","f"],["e","e","f","f"]],
  },
  // User's described layout:
  //  1 2 3   → a b c
  //  1 2 3   → a b c
  //  4 2 3   → d b c
  //  4 6 3   → d f c
  //  5 6 3   → e f c
  //  5 6 3   → e f c
  // col3(c) spans all 6, col2(b) top 3/bot 3 = b/f, col1 top2=a mid2=d bot2=e
  "3:2:1": {
    slots: 6,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr 1fr 1fr 1fr 1fr",
    areas: `"a b c" "a b c" "d b c" "d f c" "e f c" "e f c"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c"],["a","b","c"],["d","b","c"],["d","f","c"],["e","f","c"],["e","f","c"]],
  },
  // mirror of 3:2:1 — col1(a) spans all, col2 top/bot splits, col3 top2/mid2/bot2
  "1:2:3": {
    slots: 6,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr 1fr 1fr 1fr 1fr",
    areas: `"a b c" "a b c" "a b d" "a e d" "a e f" "a e f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c"],["a","b","c"],["a","b","d"],["a","e","d"],["a","e","f"],["a","e","f"]],
  },
  // col2(b) spans all, col1 and col3 each split top2/mid2/bot2
  "2:1:3": {
    slots: 6,
    columns: "1fr 1fr 1fr",
    rows: "1fr 1fr 1fr 1fr 1fr 1fr",
    areas: `"a b c" "a b c" "a b d" "e b d" "e b f" "e b f"`,
    cellAreas: ["a","b","c","d","e","f"],
    diagram: [["a","b","c"],["a","b","c"],["a","b","d"],["e","b","d"],["e","b","f"],["e","b","f"]],
  },
};