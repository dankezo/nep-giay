"""Extract the Red River banks and island rings from the dated road network PBF."""
import json, sys
import osmium
from shapely.geometry import Polygon, box
from pathlib import Path

bounds = box(105.848,21.035,105.871,21.054)
class Banks(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.water = []
    def area(self, area):
        if area.tags.get("water") != "river" and area.tags.get("waterway") != "riverbank": return
        for outer in area.outer_rings():
            pts=[(n.lon,n.lat) for n in outer]
            if len(pts)<4: continue
            polygon=Polygon(pts,[[(n.lon,n.lat) for n in ring] for ring in area.inner_rings(outer)])
            if not bounds.intersects(polygon): continue
            clip=polygon.buffer(0).intersection(bounds).simplify(.000025)
            for p in getattr(clip,"geoms",[clip]):
                if p.geom_type=="Polygon":
                    self.water.append({"osm":("way/" if area.from_way() else "relation/")+str(area.orig_id()),"outer":list(p.exterior.coords),"holes":[list(h.coords) for h in p.interiors]})
banks=Banks()
banks.apply_file(sys.argv[1],locations=True,idx="flex_mem")
if not banks.water: raise RuntimeError("Missing riverbank")
target = Path(__file__).resolve().parents[1] / "data/raw/song-hong.json"
temporary = target.with_suffix(".partial")
temporary.write_text(json.dumps(banks.water,separators=(",",":")),encoding="utf-8")
temporary.replace(target)
print("River polygons", len(banks.water))
