"""Fine-tune a YOLO layout model for this newspaper's article boxes.

Usage:
  python scripts/yolo/train-article-layout.py --data scripts/yolo/article-layout.yaml

Place labelled images and matching .txt labels in datasets/newspaper-layout.
"""
import argparse
from pathlib import Path
from ultralytics import YOLO

parser = argparse.ArgumentParser()
parser.add_argument('--data', default='scripts/yolo/article-layout.yaml')
parser.add_argument('--base-model', default='yolo11m.pt')
parser.add_argument('--epochs', type=int, default=120)
parser.add_argument('--imgsz', type=int, default=1536)
args = parser.parse_args()

if not Path(args.data).exists():
    raise SystemExit(f'Dataset configuration not found: {args.data}')

model = YOLO(args.base_model)
model.train(data=args.data, epochs=args.epochs, imgsz=args.imgsz, patience=30, project='runs/article-layout', name='raichur-belaku')
print('Copy runs/article-layout/raichur-belaku/weights/best.pt to server/models/article-layout.pt')
