import { describe, expect, it } from "vitest";
import { cleanLayout, paneAtPoint, paneCount, splitBoxes, SPLIT_LAYOUTS, STARTER_VIEWS } from "../src/viewport/split";

const W = 1000;
const H = 600;

describe("split view: the boxes", () => {
  it("covers the whole view exactly once, whatever the layout", () => {
    for (const l of SPLIT_LAYOUTS) {
      const boxes = splitBoxes(l, W, H);
      expect(boxes.length, l).toBe(paneCount(l));
      let area = 0;
      for (const b of boxes) {
        area += b.w * b.h;
        expect(b.w, l).toBeGreaterThan(0);
        expect(b.h, l).toBeGreaterThan(0);
        // inside the view
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w).toBeLessThanOrEqual(W);
        expect(b.y + b.h).toBeLessThanOrEqual(H);
      }
      expect(area, l).toBe(W * H);
      // no two boxes overlap
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          const over = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
          expect(over, `${l}: ${i} and ${j} overlap`).toBe(false);
        }
    }
  });

  it("splits on whole pixels, so no seam shows between panes", () => {
    for (const [w, h] of [
      [1001, 601],
      [999, 599],
      [1440, 900],
    ]) {
      const left = splitBoxes("cols", w, h)[0];
      expect(left.w).toBe(Math.floor(w / 2));
      expect(left.w + splitBoxes("cols", w, h)[1].w).toBe(w);
      const top = splitBoxes("leftRows", w, h)[0];
      expect(top.h).toBe(Math.floor(h / 2));
    }
  });

  it("puts the full-height pane on the right in leftRows and on the left in rightRows", () => {
    const left = splitBoxes("leftRows", W, H);
    expect(left[2].h).toBe(H); // the right column runs the whole height
    expect(left[0].h + left[1].h).toBe(H);
    const right = splitBoxes("rightRows", W, H);
    expect(right[0].h).toBe(H); // the left column runs the whole height
    expect(right[1].h + right[2].h).toBe(H);
  });
});

describe("split view: which pane a click lands in", () => {
  it("finds the pane under every corner of the view", () => {
    expect(paneAtPoint("one", 10, 10, W, H)).toBe(0);
    expect(paneAtPoint("cols", 10, 10, W, H)).toBe(0);
    expect(paneAtPoint("cols", W - 10, H - 10, W, H)).toBe(1);
    expect(paneAtPoint("grid", W - 10, H - 10, W, H)).toBe(3);
    expect(paneAtPoint("grid", W - 10, 10, W, H)).toBe(1);
    expect(paneAtPoint("leftRows", W - 10, H - 10, W, H)).toBe(2);
    expect(paneAtPoint("rightRows", 10, H - 10, W, H)).toBe(0);
  });

  it("agrees with the boxes it drew", () => {
    for (const l of SPLIT_LAYOUTS) {
      const boxes = splitBoxes(l, W, H);
      boxes.forEach((b, i) => {
        const x = b.x + Math.floor(b.w / 2);
        const y = b.y + Math.floor(b.h / 2);
        expect(paneAtPoint(l, x, y, W, H), `${l} pane ${i}`).toBe(i);
      });
    }
  });
});

describe("split view: the choice is read back safely", () => {
  it("takes only a known layout, the whole view otherwise", () => {
    for (const l of SPLIT_LAYOUTS) expect(cleanLayout(l)).toBe(l);
    for (const bad of ["", "four", "GRID", null, undefined, 4, {}, []]) expect(cleanLayout(bad)).toBe("one");
  });

  it("has a starter view for every extra pane a layout can have", () => {
    const most = Math.max(...SPLIT_LAYOUTS.map(paneCount));
    expect(STARTER_VIEWS.length).toBeGreaterThanOrEqual(most - 1);
  });
});
