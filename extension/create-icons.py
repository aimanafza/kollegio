#!/usr/bin/env python3
"""
Kollegio Fit — Icon Generator
Run once to generate extension icons: python3 create-icons.py
Requires Python 3 only (no external deps).
"""

import struct, zlib, os, math

def make_png(size):
    """
    Generates a PNG icon: dark green circle with the Kollegio asterisk mark.
    Pure Python — no Pillow or other deps required.
    """

    NAV   = (26, 43, 30)    # #1a2b1e — dark green background
    GREEN = (77, 184, 122)   # #4db87a — accent green for asterisk
    OUTER = (245, 241, 230)  # #f5f1e6 — cream outside circle (or transparent)

    def lerp(a, b, t):
        return int(a + (b - a) * t)

    def dist(x, y, cx, cy):
        return math.sqrt((x - cx) ** 2 + (y - cy) ** 2)

    def on_line(x, y, cx, cy, angle_deg, half_len, thick):
        """Returns blend amount for a line at angle_deg through center."""
        angle = math.radians(angle_deg)
        dx = math.cos(angle)
        dy = math.sin(angle)
        # Project point onto line
        px = x - cx
        py = y - cy
        along = px * dx + py * dy
        perp  = abs(px * (-dy) + py * dx)
        if abs(along) <= half_len and perp <= thick:
            # Smooth falloff at edges
            edge = min(thick - perp, 1.0)
            return min(edge, 1.0)
        return 0.0

    cx = cy = size / 2
    r = size / 2 - 0.5         # circle radius (nearly full size)
    arm_len = size * 0.34       # half-length of each arm
    arm_thick = max(1.0, size * 0.075)  # arm thickness

    pixels = []
    for y in range(size):
        row = []
        for x in range(size):
            d = dist(x + 0.5, y + 0.5, cx, cy)
            aa = 1.0
            # Anti-aliased circle edge
            edge_dist = d - (r - 1)
            if edge_dist > 1.0:
                # Outside circle → cream
                row.extend(OUTER)
                continue
            elif edge_dist > 0:
                aa = 1.0 - edge_dist  # partial pixel at edge

            # Inside circle → dark green base
            R, G, B = NAV

            # Asterisk: 4 arms at 0°, 45°, 90°, 135°
            arm_val = 0.0
            for angle in [0, 45, 90, 135]:
                arm_val = max(arm_val, on_line(x + 0.5, y + 0.5, cx, cy, angle, arm_len, arm_thick))

            if arm_val > 0:
                R = lerp(NAV[0], GREEN[0], arm_val)
                G = lerp(NAV[1], GREEN[1], arm_val)
                B = lerp(NAV[2], GREEN[2], arm_val)

            # Blend with cream for anti-aliased edge
            if aa < 1.0:
                R = lerp(OUTER[0], R, aa)
                G = lerp(OUTER[1], G, aa)
                B = lerp(OUTER[2], B, aa)

            row.extend([R, G, B])
        pixels.append(bytes(row))

    return encode_png(size, size, pixels)


def encode_png(width, height, rows):
    """Encode RGB pixel rows as a valid PNG bytestream."""

    def crc32(data):
        return struct.pack('>I', zlib.crc32(data) & 0xFFFFFFFF)

    def chunk(tag, data):
        tag = tag if isinstance(tag, bytes) else tag.encode()
        return struct.pack('>I', len(data)) + tag + data + crc32(tag + data)

    sig  = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0))

    raw = b''.join(b'\x00' + row for row in rows)
    idat = chunk(b'IDAT', zlib.compress(raw, 9))
    iend = chunk(b'IEND', b'')

    return sig + ihdr + idat + iend


if __name__ == '__main__':
    os.makedirs('icons', exist_ok=True)
    for size in [16, 48, 128]:
        png = make_png(size)
        path = f'icons/icon{size}.png'
        with open(path, 'wb') as f:
            f.write(png)
        print(f'  ✓  {path}  ({size}×{size}px, {len(png)} bytes)')
    print('\nAll icons created. Load the extension in Chrome:')
    print('  chrome://extensions  →  Load unpacked  →  select this folder')
