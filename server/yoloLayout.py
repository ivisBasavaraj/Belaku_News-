"""YOLO newspaper-article layout inference worker.

The model must be trained with an `article` class. Its input/output protocol is
JSON so the Node server remains independent of Python model packages.
"""
import argparse
import base64
import io
import json
import sys

from PIL import Image
from ultralytics import YOLO


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--model', required=True)
    parser.add_argument('--confidence', type=float, default=0.25)
    args = parser.parse_args()

    payload = json.load(sys.stdin)
    encoded = payload['image'].split(',', 1)[-1]
    image = Image.open(io.BytesIO(base64.b64decode(encoded))).convert('RGB')
    width, height = image.size
    prediction = YOLO(args.model).predict(image, conf=args.confidence, verbose=False)[0]

    names = prediction.names
    hotspots = []
    for box in prediction.boxes:
        class_id = int(box.cls.item())
        class_name = str(names[class_id]).lower()
        # The training configuration uses only article. Accept common label
        # aliases so a compatible layout model can also be deployed.
        if class_name not in {'article', 'news_article', 'article_block'}:
            continue
        left, top, right, bottom = box.xyxy[0].tolist()
        hotspots.append({
            'x': left / width * 100,
            'y': top / height * 100,
            'width': (right - left) / width * 100,
            'height': (bottom - top) / height * 100,
        })

    print(json.dumps({'hotspots': hotspots}))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(json.dumps({'error': str(error)}))
