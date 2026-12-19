"""Convert locally cached OpenFreeMap z14 x-y.pbf tiles into the street scene format.

Usage and data attribution are in public/map/README.md. No network at runtime.
"""
import json
import sys
from pathlib import Path

from mapbox_vector_tile import decode
from shapely.geometry import box, shape

WIDTH = dict(motorway=16, trunk=14, primary=12, secondary=10, tertiary=8,
             minor=6, service=4, track=4, path=2, pier=2)


def parts(geometry, kind):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for piece in geometry.geoms:
            yield from parts(piece, kind)


def append_tile(data, file, x, y):
    layers = decode(file.read_bytes(), default_options={'y_coord_down': True})
    for layer in ('transportation', 'transportation_name', 'building', 'water', 'landcover'):
        if layer not in layers:
            continue
        tile = layers[layer]
        extent = tile['extent']
        clip = box(0, 0, extent, extent)

        def project(line, ring=False):
            result = []
            for u, v in line.coords:
                pt = [round((x - 13598 + u / extent) * 2073),
                      round((y - 6651 + v / extent) * 2073)]
                if pt != result[-2:]:
                    result.extend(pt)
            if ring and result[:2] == result[-2:]:
                del result[-2:]
            return result

        for feature in tile['features']:
            tags = feature['properties']
            category = tags.get('class')
            linear = layer.startswith('transportation')
            if linear and (category not in WIDTH or tags.get('brunnel') == 'tunnel'):
                continue
            if layer == 'landcover' and category not in ('wood', 'grass', 'wetland', 'farmland'):
                continue
            geom = shape(feature['geometry'])
            # MVT features include buffers from adjacent tiles. Never use the
            # buffer to draw a second, offset copy of a road or lake edge.
            if not geom.is_valid:
                geom = geom.buffer(0)
            clipped = geom.intersection(clip)
            if linear:
                name = tags.get('name:zh') or tags.get('name')
                for line in parts(clipped, 'LineString'):
                    pts = project(line)
                    if len(pts) < 4:
                        continue
                    if layer == 'transportation':
                        data['roads'].append([WIDTH[category], *pts])
                    elif name:
                        data['names'].append([name, *pts])
                continue
            for poly in parts(clipped, 'Polygon'):
                outer = project(poly.exterior, ring=True)
                if len(outer) < 6:
                    continue
                if layer == 'building':
                    if poly.area * (2073 / extent) ** 2 >= 20:
                        data['buildings'].append([max(3, round(tags.get('render_height', 5))), *outer])
                    continue
                holes = [project(ring, ring=True) for ring in poly.interiors]
                data['water' if layer == 'water' else 'green'].append(
                    [outer, *(ring for ring in holes if len(ring) >= 6)])


def join_roads(data):
    """Match metre rounding at clipped endpoints, without moving interior nodes."""
    existing = set()
    for name in ('jiangbei', 'south'):
        lines = json.loads((Path(__file__).resolve().parents[1] / 'public' / 'map' / f'{name}.json').read_text())
        for _, *points in lines['roads']:
            for x, z in (points[:2], points[-2:]):
                if x == 18657 or z == -20730:
                    existing.add((x, z))
    for key in ('roads', 'names'):
        for line in data[key]:
            for i in (1, len(line) - 2):
                x, z = line[i:i+2]
                if (x, z) in existing:
                    continue
                if z == -20730 and x <= 18657:
                    delta = (1, 0)
                elif x == 18657 and z >= -20730:
                    delta = (0, 1)
                else:
                    continue
                for offset in (1, -1, 2, -2):
                    point = (x + offset * delta[0], z + offset * delta[1])
                    if point in existing:
                        line[i:i+2] = point
                        break


def extract(source):
    data = {key: [] for key in ('roads', 'names', 'buildings', 'water', 'green')}
    for y in range(6623, 6670):
        for x in range(13587 if y < 6641 else 13607, 13611):
            append_tile(data, source / f'{x}-{y}.pbf', x, y)
    join_roads(data)
    return data


if __name__ == '__main__':
    result = extract(Path(sys.argv[1]))
    print(json.dumps(result, ensure_ascii=False, separators=(',', ':')))
