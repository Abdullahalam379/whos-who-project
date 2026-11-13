from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

output = Path(__file__).resolve().parents[1] / "review" / "dashboard-quality-review" / "fictional-qa-portrait.png"
output.parent.mkdir(parents=True, exist_ok=True)
image = Image.new("RGB", (600, 760), "#eaf0f6")
draw = ImageDraw.Draw(image)

# Original flat illustration for local QA only; it does not depict a real person.
draw.rectangle((32, 32, 568, 728), fill="#f8fafc", outline="#d7e0eb", width=2)
draw.ellipse((160, 108, 440, 388), fill="#d9e4ef")
draw.polygon([(92, 675), (120, 506), (218, 425), (300, 466), (382, 425), (480, 506), (508, 675)], fill="#08296c")
draw.polygon([(218, 425), (300, 486), (382, 425), (350, 675), (250, 675)], fill="#ffffff")
draw.ellipse((226, 175, 374, 338), fill="#d2a17d")
draw.pieslice((210, 143, 390, 330), 180, 360, fill="#17243b")
draw.rectangle((210, 232, 225, 278), fill="#17243b")
draw.rectangle((375, 232, 390, 278), fill="#17243b")
draw.rectangle((270, 330, 330, 399), fill="#c18a69")
draw.rectangle((32, 676, 568, 728), fill="#c1272d")
font = ImageFont.load_default(size=22)
label = "FICTIONAL QA SAMPLE"
left = (600 - draw.textbbox((0, 0), label, font=font)[2]) // 2
draw.text((left, 692), label, fill="#ffffff", font=font)
image.save(output, format="PNG", optimize=True)
print(output)
