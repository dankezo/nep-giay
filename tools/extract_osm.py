"""Extract the pinned Geofabrik PBF into a small reproducible GeoJSON source.
Requires pyosmium. Roads retain original OSM node references for accurate junctions.
"""
import argparse
import json
import math
import re
from pathlib import Path
import osmium

SOURCE = "https://download.geofabrik.de/asia/vietnam/vietnam-261129.osm.pbf"
BOUNDS = (105.802, 21.016, 105.872, 21.087)
WALKABLE = {"primary", "secondary", "tertiary", "residential", "living_street", "unclassified", "service", "pedestrian", "footway", "path", "steps", "cycleway", "track", "primary_link", "secondary_link", "tertiary_link"}
WATERS = {"Hồ Hoàn Kiếm", "Hồ Gươm", "Hồ Tây", "Hồ Trúc Bạch", "Hoan Kiem Lake", "West Lake", "Truc Bach Lake"}
POIS = re.compile(r"Tháp Rùa|Ô Quan Chưởng|Đoan Môn|Phủ Tây Hồ|Ngọc Sơn|Chùa Trấn Quốc|Thê Húc|Khuê Văn Các|Văn Miếu|Bảo tàng Mỹ thuật|Nhà hát Lớn|Lăng Chủ tịch|Tràng Tiền|Chợ Đồng Xuân|Nhà thờ Lớn|Hồ Hoàn Kiếm|Hồ Tây|Hồ Trúc Bạch|Cột cờ Hà Nội|Hỏa Lò|Long Biên|Quốc gia|Lịch sử Quốc gia|Chùa Một Cột|Hàng Đào", re.I)


def inside(lon, lat):
    return BOUNDS[0] <= lon <= BOUNDS[2] and BOUNDS[1] <= lat <= BOUNDS[3]


def feature(typ, coords, properties):
    return {"type": "Feature", "properties": properties, "geometry": {"type": typ, "coordinates": coords}}


class Extract(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.nodes = {}
        self.ways = {}
        self.roads = []
        self.waters = []
        self.pois = []

    def node(self, n):
        if not n.location.valid():
            return
        lon, lat = n.location.lon, n.location.lat
        if inside(lon, lat):
            self.nodes[n.id] = [lon, lat]
            name = n.tags.get("name", "")
            if POIS.search(name):
                self.pois.append((f"node/{n.id}", name, lon, lat))

    def way(self, w):
        ids = [n.ref for n in w.nodes]
        if len(ids) < 2 or not any(i in self.nodes for i in ids):
            return
        coords = [self.nodes[i] for i in ids if i in self.nodes]
        name = w.tags.get("name", "")
        if POIS.search(name):
            self.pois.append((f"way/{w.id}", name, sum(c[0] for c in coords)/len(coords), sum(c[1] for c in coords)/len(coords)))
        if len(coords) == len(ids):
            self.ways[w.id] = ids
            if name in WATERS and ids[0] == ids[-1] and w.tags.get("natural") == "water":
                self.waters.append(feature("Polygon", [coords], {"osm":f"way/{w.id}", "name": name, "kind": "water"}))
        highway = w.tags.get("highway")
        if highway not in WALKABLE or w.tags.get("area") == "yes" or w.tags.get("foot") in {"no","private"}:
            return
        if w.tags.get("access") in {"no","private"} and w.tags.get("foot") not in {"yes","designated","permissive"}:
            return
        # Do not connect two in-bounds portions separated by an excursion outside the bbox.
        run = []
        def emit():
            if len(run) < 2:
                return
            self.roads.append(feature("LineString",[self.nodes[i] for i in run],
                {"kind":"road", "osm":f"way/{w.id}", "nodes":list(run), "highway":highway, "name":name}))
        for node_id in ids:
            if node_id in self.nodes:
                run.append(node_id)
            else:
                emit()
                run = []
        emit()

    def relation(self, r):
        name = r.tags.get("name","")
        if name not in WATERS or r.tags.get("type") != "multipolygon":
            return
        lines = [self.ways[m.ref][:] for m in r.members if m.type=="w" and m.role in {"","outer"} and m.ref in self.ways]
        while lines:
            chain = lines.pop()
            while chain[0] != chain[-1]:
                for j, part in enumerate(lines):
                    if part[0] == chain[-1] or part[-1] == chain[-1]:
                        if part[-1] == chain[-1]:
                            part.reverse()
                        chain.extend(part[1:])
                        lines.pop(j)
                        break
                else:
                    break
            if len(chain)>3 and chain[0]==chain[-1]:
                self.waters.append(feature("Polygon", [[self.nodes[i] for i in chain]], {"kind":"water","name":name,"osm":f"relation/{r.id}"}))


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("pbf",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--pois",type=Path)
    args=parser.parse_args()
    data=Extract()
    data.apply_file(str(args.pbf))
    if len(data.roads)<100 or len(data.waters)<2:
        raise ValueError(f"Incomplete extract: {len(data.roads)} roads, waters: {[f['properties'] for f in data.waters]}")
    collection={"type":"FeatureCollection","bbox":BOUNDS,"source":SOURCE,
        "attribution":"© OpenStreetMap contributors","license":"ODbL-1.0","features":data.roads+data.waters}
    args.output.parent.mkdir(parents=True,exist_ok=True)
    temp=args.output.with_suffix(".geojson.tmp")
    temp.write_text(json.dumps(collection,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    temp.replace(args.output)
    if args.pois:
        args.pois.write_text(json.dumps(data.pois,ensure_ascii=False,indent=1),encoding="utf-8")
    print(len(data.roads),"roads;",[f["properties"] for f in data.waters])

if __name__=="__main__":
    main()
