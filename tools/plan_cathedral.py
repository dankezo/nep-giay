"""Render the west-bank plan and the walk-through from the in-game review capture."""
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
folder = root / "evidence/pho-nha-tho"
plan = json.loads((root / ".cache/pho-nha-tho-plan.json").read_text(encoding="utf8"))
paper, ink, rust = "#F8F2E4", "#343C36", "#A34530"
font_dir = Path("C:/Windows/Fonts")


def font(size, face="segoeui"):
    return ImageFont.truetype(str(font_dir / (face + ".ttf")), size)


scale = 13
chart = Image.new("RGB", (956, 598), "#DEE0C8")
draw = ImageDraw.Draw(chart)


def xy(x, z):
    return round((x + 62.5) * scale), round((z + 24) * scale)


def spot(p):
    return xy(p["x"], p["z"])


def slab(site, width, back, front):
    angle = site["angle"]
    co, si = math.cos(angle), math.sin(angle)
    return [xy(site["x"] + x*co + z*si, site["z"] - x*si + z*co)
            for x, z in [(-width, back), (width, back), (width, front), (-width, front)]]


roads = plan["streets"]
for color, inset in [("#B7B5A3", 0), ("#F4EEDC", 3)]:
    for edge in roads:
        points = spot(edge["a"]), spot(edge["b"])
        radius = edge["radius"]
        width = round(2 * radius * scale) - inset
        draw.line(points, color, width=width)
        for x, y in points:
            r = width // 2
            draw.ellipse((x-r, y-r, x+r, y+r), fill=color)
draw.polygon([spot(p) for p in plan["lake"]], fill="#90BCB1", outline="#538D83", width=2)
for house in plan["fronts"]:
    size = house["size"]
    draw.polygon(slab(house, size*.78, -size, size), fill="#CEB491", outline="#A79476")
church = plan["building"]
d, w = church["halfDepth"], church["halfWidth"]
for walk in plan["entranceWalks"]:
    site = {**walk["center"], "angle": walk["angle"]}
    draw.polygon(slab(site,walk["halfWidth"],-walk["halfDepth"],walk["halfDepth"]),fill="#EEE1C5")
draw.polygon(slab(church, w, -d, d + church["apron"]), fill="#EEE1C5", outline="#AC9275")
draw.polygon(slab(church, w, -d, d), fill="#596F65", outline="#384F44", width=2)
for hand in [-1, 1]:
    co, si = math.cos(church["angle"]), math.sin(church["angle"])
    u, v = hand*w*.69, d*.7
    tower = {**church, "x": church["x"]+u*co+v*si, "z": church["z"]-u*si+v*co}
    draw.polygon(slab(tower, .81, -.9, .9), fill="#D1CFB1", outline="#384F44", width=2)
nodes = {p["id"]: p for edge in roads for p in (edge["a"], edge["b"])}
route = [spot(nodes[node]) for node in plan["via"]]
draw.line(route, paper, width=10, joint="curve")
draw.line(route, rust, width=4, joint="curve")
for i, stop in enumerate(plan["stopCoordinates"], 1):
    x, y = spot(stop)
    draw.ellipse((x-12, y-12, x+12, y+12), fill=rust, outline=paper, width=2)
    draw.text((x, y-1), str(i), font=font(15,"segoeuib"), anchor="mm", fill=paper)
for x,z,label in [(-48,-10,"Ấu Triệu"),(-26,-10.6,"Phố Nhà Thờ"),(-12,-5.1,"Hàng Trống"),
                  (-32,5.5,"Nhà Chung"),(2,-4,"Hồ Gươm"),(-48,4.5,"Nhà thờ Lớn")]:
    draw.text(xy(x,z), label, anchor="mm", font=font(17,"segoeuii"), fill=ink, stroke_width=2, stroke_fill=paper)
draw.line([(926,63),(926,28)],fill=ink,width=2)
draw.polygon([(926,21),(920,37),(932,37)],fill=ink)
draw.text((926,76),"Bắc",font=font(13),fill=ink,anchor="mm")

sheet=Image.new("RGB",(1350,752),paper)
sheet.paste(chart,(27,109))
caption=ImageDraw.Draw(sheet)
caption.text((29,21),"Từ Hồ Gươm vào phố Nhà Thờ",font=font(41,"segoeuib"),fill=ink)
caption.text((31,78),"Mặt bằng trong trò chơi  /  Hướng bắc ở phía trên",font=font(16),fill="#62675B")
for i,(head, sub) in enumerate([
    ("Bờ Hồ Gươm", "Rời lối dạo ở Lê Thái Tổ.\nĐi dọc Hàng Trống đến ngã rẽ."),
    ("Phố Nhà Thờ", "Rẽ về phía tây. Hai dãy cửa hàng\nmở mặt ra phố, dẫn tới hai tháp."),
    ("Quảng trường", "Tượng Đức Mẹ ở sân trước.\nHai bên tượng có lối lên thềm.")],1):
    y=143+(i-1)*130
    caption.text((1007,y+4),str(i),font=font(21,"segoeuib"),fill=rust)
    caption.text((1036,y),head,font=font(24,"segoeuib"),fill=ink)
    caption.multiline_text((1036,y+41),sub,font=font(16),fill=ink,spacing=6)
caption.line((1007,535,1315,535), fill="#CABDA6", width=2)
caption.text((1007,558),"275 m",font=font(39,"georgia"),fill=rust)
caption.multiline_text((1008,617),"Chiều dài tuyến theo dữ liệu OSM.\nCác ô phố được nới cho sa bàn.",font=font(16),fill=ink,spacing=6)
caption.text((29,719),"Nguồn đường và mặt nước © OpenStreetMap contributors. Mái nhà biểu thị cách bố trí trong game.",font=font(14),fill="#62675B")
sheet.save(folder/"mat-bang.png",optimize=True)

strip=Image.new("RGB",(1470,358),paper)
caption=ImageDraw.Draw(strip)
for i,(name,label) in enumerate([("bo-ho","Bờ Hồ Gươm"),("hang-trong","Ngã rẽ Hàng Trống – Nhà Thờ"),("quang-truong","Quảng trường trước Nhà thờ Lớn")]):
    with Image.open(folder/(name+".jpg")) as frame:
        strip.paste(frame.resize((490,306),Image.Resampling.LANCZOS),(i*490,0))
    caption.text((i*490+14,318),label,font=font(19),fill=ink)
strip.save(folder/"tu-bo-ho-vao-pho.jpg",quality=94)
