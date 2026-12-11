#!/usr/bin/env python3
"""
Reusable chroma-key & slicer for magenta-backed parchment paper sheets.

Usage:
  python scripts/process_papers.py "Par Asset/Paper Par"
  python scripts/process_papers.py "Par Asset/Paper Par/sheet.jpeg" --out public/landing/board
"""

import argparse
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, gaussian_filter, label

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def collect_inputs(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if target.is_dir():
        files = sorted(p for p in target.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTS)
        return files
    raise FileNotFoundError(f"Input path not found: {target}")


def chroma_key_magenta(rgb: np.ndarray) -> np.ndarray:
    """Remove solid/noisy #FF00FF magenta background with 1px erode, feather, and despill."""
    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)

    # Distance to pure magenta + magenta dominance (min(R,B) - G)
    dist = np.sqrt((255.0 - r) ** 2 + g ** 2 + (255.0 - b) ** 2)
    magenta_excess = np.minimum(r, b) - g

    # Solid foreground where either far from magenta OR green channel is close to R/B
    fg_mask = (dist > 155.0) & (magenta_excess < 42.0)

    # 1px erosion to shave JPEG compression fringe, then slight feather
    eroded = binary_erosion(fg_mask, iterations=1)
    alpha = gaussian_filter(eroded.astype(np.float32), sigma=0.65)
    alpha = np.clip((alpha - 0.12) / 0.88, 0.0, 1.0)

    # Despill edge & semi-transparent pixels where magenta dominates green
    edge_band = (alpha > 0.0) & (alpha < 0.995) | (magenta_excess > 15.0)
    despill_cap = g + np.maximum(np.abs(r - b) * 0.35, 14.0)
    r_clean = np.where(edge_band & (r > despill_cap), despill_cap, r)
    b_clean = np.where(edge_band & (b > despill_cap), despill_cap, b)

    rgba = np.dstack([
        np.clip(r_clean, 0, 255).astype(np.uint8),
        np.clip(g, 0, 255).astype(np.uint8),
        np.clip(b_clean, 0, 255).astype(np.uint8),
        np.clip(alpha * 255.0, 0, 255).astype(np.uint8),
    ])
    return rgba


def sort_reading_order(boxes: list[tuple[int, int, int, int]]) -> list[tuple[int, int, int, int]]:
    """Sort bounding boxes (y0, x0, y1, x1) in top-to-bottom rows, left-to-right."""
    if not boxes:
        return boxes
    heights = [y1 - y0 for y0, _, y1, _ in boxes]
    row_thresh = max(40.0, float(np.median(heights)) * 0.45)

    boxes_y = sorted(boxes, key=lambda b: b[0])
    rows: list[list[tuple[int, int, int, int]]] = []
    for box in boxes_y:
        cy = (box[0] + box[2]) * 0.5
        placed = False
        for row in rows:
            row_cy = float(np.mean([(b[0] + b[2]) * 0.5 for b in row]))
            if abs(cy - row_cy) <= row_thresh:
                row.append(box)
                placed = True
                break
        if not placed:
            rows.append([box])

    ordered: list[tuple[int, int, int, int]] = []
    for row in rows:
        ordered.extend(sorted(row, key=lambda b: b[1]))
    return ordered


def process_sheet(sheet_path: Path, out_dir: Path, start_index: int, pad: int = 4) -> int:
    with Image.open(sheet_path) as im:
        rgb = np.array(im.convert("RGB"))

    rgba = chroma_key_magenta(rgb)
    alpha_mask = rgba[:, :, 3] > 20
    labeled, num_features = label(alpha_mask)

    h, w = alpha_mask.shape
    min_area = max(1200, int(h * w * 0.002))

    raw_boxes: list[tuple[int, int, int, int]] = []
    for idx in range(1, num_features + 1):
        ys, xs = np.where(labeled == idx)
        if len(ys) < min_area:
            continue
        raw_boxes.append((int(ys.min()), int(xs.min()), int(ys.max()), int(xs.max())))

    ordered_boxes = sort_reading_order(raw_boxes)
    paper_num = start_index
    for y0, x0, y1, x1 in ordered_boxes:
        cy0 = max(0, y0 - pad)
        cx0 = max(0, x0 - pad)
        cy1 = min(h, y1 + 1 + pad)
        cx1 = min(w, x1 + 1 + pad)

        crop = Image.fromarray(rgba[cy0:cy1, cx0:cx1], mode="RGBA")
        if crop.width > 720 or crop.height > 720:
            crop.thumbnail((720, 720), Image.Resampling.LANCZOS)

        out_file = out_dir / f"paper-{paper_num}.webp"
        crop.save(out_file, "WEBP", quality=88, method=4)
        kb = out_file.stat().st_size / 1024.0
        print(f"{out_file.name:<14} {crop.width:>4}x{crop.height:<4}  ({kb:.1f} KB)")
        paper_num += 1

    return paper_num


def main() -> int:
    parser = argparse.ArgumentParser(description="Slice magenta-backed paper sheet into paper-N.webp assets.")
    parser.add_argument("input", help="Path to a sheet image or folder containing sheet image(s)")
    parser.add_argument("--out", default="public/landing/board", help="Output directory (default: public/landing/board)")
    args = parser.parse_args()

    inputs = collect_inputs(Path(args.input))
    if not inputs:
        print(f"No images found in {args.input}", file=sys.stderr)
        return 1

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    next_idx = 1
    for sheet in inputs:
        print(f"Processing: {sheet}")
        next_idx = process_sheet(sheet, out_dir, next_idx)

    print(f"Done: {next_idx - 1} paper(s) written to {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
