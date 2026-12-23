# -*- coding: utf-8 -*-
"""生成斑马英语 PWA 图标：风格与 App 内 SVG 斑马吉祥物一致。"""
from PIL import Image, ImageDraw
import math, os

S = 4  # 超采样倍率，抗锯齿
BASE = 160  # 设计坐标系（与 SVG viewBox 一致）

def C(hexstr):
    h = hexstr.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)

def E(cx, cy, rx, ry):
    """设计坐标 -> 像素坐标。"""
    return (int((cx - rx) * S), int((cy - ry) * S),
            int((cx + rx) * S), int((cy + ry) * S))

def rot_ellipse(base, cx, cy, rx, ry, angle, color):
    """在透明层上画椭圆并旋转后贴回。"""
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse(E(cx, cy, rx, ry), fill=color)
    layer = layer.rotate(angle, resample=Image.BICUBIC, center=(cx * S, cy * S))
    base.alpha_composite(layer)

def rot_rect(base, x, y, w, h, angle, color, radius=0):
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    box = (int(x * S), int(y * S), int((x + w) * S), int((y + h) * S))
    if radius:
        d.rounded_rectangle(box, radius=int(radius * S), fill=color)
    else:
        d.rectangle(box, fill=color)
    layer = layer.rotate(angle, resample=Image.BICUBIC, center=((x + w/2) * S, (y + h/2) * S))
    base.alpha_composite(layer)

def draw_zebra(size):
    img = Image.new('RGBA', (BASE * S, BASE * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # 黄色圆角背景（安全区，maskable 友好）
    d.rounded_rectangle((0, 0, BASE * S, BASE * S), radius=int(34 * S), fill=C('#FFDE59'))

    # 耳朵（白色 + 粉色内）
    rot_ellipse(img, 50, 42, 13, 20, -25, C('#FFFFFF'))
    rot_ellipse(img, 110, 42, 13, 20, 25, C('#FFFFFF'))
    rot_ellipse(img, 50, 44, 7, 12, -25, C('#FFB3C1'))
    rot_ellipse(img, 110, 44, 7, 12, 25, C('#FFB3C1'))

    # 鬃毛（橙色椭圆）
    rot_ellipse(img, 80, 30, 8, 15, 0, C('#FF8A3D'))
    rot_ellipse(img, 66, 34, 7, 13, -22, C('#FF9F1C'))
    rot_ellipse(img, 94, 34, 7, 13, 22, C('#FF9F1C'))
    rot_ellipse(img, 55, 44, 6, 11, -32, C('#FF8A3D'))
    rot_ellipse(img, 105, 44, 6, 11, 32, C('#FF8A3D'))

    # 脸
    d.ellipse(E(80, 88, 45, 48), fill=C('#FFFFFF'))

    # 黑条纹
    rot_rect(img, 73, 44, 10, 18, 0, C('#3D2E1F'), radius=5)
    rot_rect(img, 55, 53, 10, 22, -24, C('#3D2E1F'), radius=5)
    rot_rect(img, 95, 53, 10, 22, 24, C('#3D2E1F'), radius=5)

    # 腮红
    d.ellipse(E(49, 98, 9, 5), fill=C('#FFB3C1'))
    d.ellipse(E(111, 98, 9, 5), fill=C('#FFB3C1'))

    # 眼睛（黑 + 高光）
    d.ellipse(E(63, 84, 8, 10), fill=C('#3D2E1F'))
    d.ellipse(E(97, 84, 8, 10), fill=C('#3D2E1F'))
    d.ellipse(E(65, 81, 3, 3), fill=C('#FFFFFF'))
    d.ellipse(E(99, 81, 3, 3), fill=C('#FFFFFF'))

    # 口鼻
    d.ellipse(E(80, 106, 21, 15), fill=C('#FFF0F2'))
    d.ellipse(E(73, 103, 3.2, 4.2), fill=C('#FF6B81'))
    d.ellipse(E(87, 103, 3.2, 4.2), fill=C('#FF6B81'))
    # 微笑弧线
    d.arc(E(80, 110, 10, 9), start=15, end=165, fill=C('#3D2E1F'), width=int(3 * S))

    # 缩放输出（背景圆角外的透明区域保留，供 maskable 使用）
    img = img.resize((size, size), Image.LANCZOS)
    return img

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')
os.makedirs(OUT, exist_ok=True)
sizes = {
    'icon-192.png': 192,
    'icon-512.png': 512,
    'icon-180.png': 180,
}
for name, sz in sizes.items():
    ic = draw_zebra(sz)
    ic.save(os.path.join(OUT, name), 'PNG')
    print('generated', name, sz)

# favicon
ic = draw_zebra(64)
ic.save(os.path.join(OUT, 'favicon.png'), 'PNG')
print('generated favicon.png 64')
