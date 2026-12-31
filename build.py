"""src/ parcalarini tek dosyada birlestirir: TV-Kumanda.js. Calistir: python3 build.py"""
from pathlib import Path
R = Path(__file__).parent
S = R / "src"
read = lambda n: (S / n).read_text(encoding="utf-8")
html = read("head.html") + read("tokens.css") + read("body.html")
assert "`" not in html and "${" not in html, "Sayfada ters tirnak ya da ${ olamaz, String.raw icine gomuluyor"
app = read("app.js")
assert app.count("@@HTML@@") == 1
(R / "TV-Kumanda.js").write_text(app.replace("@@HTML@@", html), encoding="utf-8")
# Tarayicida bakmak icin onizleme sayfalari
P = R / "onizleme"
P.mkdir(exist_ok=True)
for ad, deger in {"kumanda": "1", "kurulum": "'setup'", "kanallar": "'kanal'", "tuslar": "'tus'", "kutu": "'kutu'"}.items():
    (P / (ad + ".html")).write_text(html.replace("<script>\n(function", "<script>window.__demo=" + deger + ";</script>\n<script>\n(function", 1), encoding="utf-8")
print("Tamam: TV-Kumanda.js")
