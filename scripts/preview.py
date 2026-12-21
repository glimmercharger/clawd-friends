"""Print every Clawd in colour, drawn the same way the mod draws them.

    python3 scripts/preview.py
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(HERE, '..', 'hooks', 'register.tsx')
QUADRANT = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def fg(h):
    return '\x1b[38;2;%d;%d;%dm' % hex_rgb(h)


def bg(h):
    return '\x1b[48;2;%d;%d;%dm' % hex_rgb(h)


RESET = '\x1b[0m'
INVERSE = '\x1b[7m'


def load():
    s = open(SOURCE).read()
    palette = dict(re.findall(r"^\s+(\w): '(#[0-9A-Fa-f]{6})',$", s[s.index('const PALETTE'):s.index('const B0')], re.M))
    special = {}
    for k, glyph, color, back in re.findall(r"(\w): \{ glyph: '([^']+)', color: '([^']+)'(?:, bg: '([^']+)')? \}", s):
        special[k] = (glyph, color, back or None)
    consts = dict(re.findall(r"const (B\d) = '([^']+)'", s))
    block = s[s.index('const FRIENDS'):s.index('const POOF')]
    friends = []
    for m in re.finditer(r"name: '([^']+)',\s*art: \[(.*?)\](,\s*plain: true)?,?\s*\}", block, re.S):
        rows = []
        for tok in re.findall(r"'[^']*'(?:\s*\+\s*'[^']*')?|B\d(?:\s*\+\s*'[^']*')?", m.group(2)):
            parts = [p.strip() for p in tok.split('+')]
            rows.append(''.join(consts[p] if p in consts else p.strip("'") for p in parts))
        friends.append((m.group(1), rows, bool(m.group(3)), None))
    shape = re.findall(r"'([^']*)'", s[s.index('const FLAG_SHAPE'):s.index('const flag =')])
    dark = re.search(r"const DARK = '([^']+)'", s).group(1)
    for name, body in re.findall(r"flag\('([^']+)', \[([^\]]*)\]\)", s):
        stripes = [dark if t.strip() == 'DARK' else t.strip().strip("'") for t in body.split(',')]
        colors = {str(i + 1): c for i, c in enumerate(stripes)}
        art = [''.join('.' if c == '.' else str(((x // 2 + r // 2) * len(stripes)) // 11 + 1) for x, c in enumerate(row))
               for r, row in enumerate(shape)]
        friends.append((name, art, False, colors))
    return palette, special, friends


def draw(art, palette, special, plain, colors=None):
    palette = {**palette, **(colors or {})}
    width = max(len(r) for r in art)
    rows = [r.ljust(width, '.') for r in art]
    if len(rows) % 2:
        rows.append('.' * width)
    grid = []
    for y in range(0, len(rows), 2):
        line = []
        for x in range(0, width, 2):
            px = [rows[y][x], rows[y][x + 1] if x + 1 < width else '.',
                  rows[y + 1][x], rows[y + 1][x + 1] if x + 1 < width else '.']
            sp = next((k for k in special if k in px), None)
            if sp:
                line.append((sp, 15, sp))
                continue
            counts = {}
            for c in px:
                if c != '.':
                    counts[c] = counts.get(c, 0) + 1
            ink = '.'
            for c, n in counts.items():
                best = counts.get(ink, 0)
                if n > best or (n == best and ink == 'O'):
                    ink = c
            bits = sum(1 << i for i, c in enumerate(px) if c == ink and ink != '.')
            line.append((ink, bits, None))
        grid.append(line)

    out = []
    for y, line in enumerate(grid):
        text = ''
        for x, (ink, bits, sp) in enumerate(line):
            if sp:
                glyph, color, back = special[sp]
                text += fg(color) + (bg(back) if back else '') + glyph + RESET
                continue
            top = bits & 3
            bottom = bits & 12
            below = grid[y + 1][x][1] if y + 1 < len(grid) else 0

            def inside(i):
                if bits & (1 << i):
                    return True
                ry = y * 2 + (i >> 1)
                row = rows[ry]
                p = x * 2 + (i & 1)
                column = ''.join(r[p] if p < len(r) else '.' for r in rows)
                return (re.search(r'[^.]', row[:p]) and re.search(r'[^.]', row[p + 1:])
                        and re.search(r'[^.]', column[:ry]) and re.search(r'[^.]', column[ry + 1:]))

            filled = (not plain and all(inside(i) for i in range(4))
                      and bottom and (top or (below & 3)))
            if not bits:
                text += ' '
            elif filled:
                text += fg(palette[ink]) + INVERSE + QUADRANT[15 - bits] + RESET
            else:
                text += fg(palette[ink]) + QUADRANT[bits] + RESET
        out.append(text)
    return out


def main():
    palette, special, friends = load()
    if '--pride' in sys.argv:
        friends = [f for f in friends if f[3]]
    per_row = 4
    cell = 14
    for start in range(0, len(friends), per_row):
        group = friends[start:start + per_row]
        drawn = [draw(art, palette, special, plain, colors) for _, art, plain, colors in group]
        height = max(len(d) for d in drawn)
        for d in drawn:
            while len(d) < height:
                d.insert(0, '')
        visible = lambda t: len(re.sub(r'\x1b\[[0-9;]*m', '', t))
        for i in range(height):
            print('  ' + ''.join(d[i] + ' ' * (cell - visible(d[i])) for d in drawn))
        print('  ' + ''.join(name.replace(' Clawd', '').ljust(cell) for name, _, _, _ in group))
        print()


if __name__ == '__main__':
    sys.exit(main())
