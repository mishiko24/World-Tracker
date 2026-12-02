// SIPRI's condition for images with its figures: say that the image was made on World Tracker, with data from SIPRI
// (src/data/sipri.ts). A small line above the footer.

import { SIPRI_IMAGE_CREDIT } from "../data/sipri";
import { text } from "./draw";

export function drawSipriCredit(ctx: CanvasRenderingContext2D, x: number, y: number, align: "left" | "center" = "center"): void {
  text(ctx, SIPRI_IMAGE_CREDIT, x, y, 12, 500, "rgba(255, 255, 255, 0.6)", align);
}
