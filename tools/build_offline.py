#!/usr/bin/env python3
"""把标题页 + 开场页 + 编辑部内页打包成一个离线单文件 HTML。

用法：python3 tools/build_offline.py
产物：项目根目录 / 雾津日报.html
"""
import base64
import io
import json
import pathlib
import re

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "雾津日报.html"


def image_uri(path, max_width, quality=82):
    """压缩并按 MIME 内联为 data URI。"""
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    if im.width > max_width:
        im = im.resize((max_width, round(im.height * max_width / im.width)), Image.LANCZOS)

    buf = io.BytesIO()
    if has_alpha:
        im = im.convert("RGBA").quantize(colors=48, method=Image.FASTOCTREE)
        im.save(buf, "PNG", optimize=True)
        mime = "image/png"
    else:
        im.convert("RGB").save(buf, "JPEG", quality=quality, optimize=True, progressive=True)
        mime = "image/jpeg"
    data = base64.b64encode(buf.getvalue()).decode()
    print(f"  {path.name:28s} {im.size[0]}x{im.size[1]}  {len(buf.getvalue()) / 1024:6.1f} KB")
    return f"data:{mime};base64,{data}"


def read(rel_path):
    return (ROOT / rel_path).read_text(encoding="utf-8")


def main():
    index_html = read("index.html")

    # ---- 标题页 / 弹层 ----
    start = index_html.index("<!-- ==================== 标题页")
    end = index_html.index('<script src="src/data.js">')
    title_block = index_html[start:end].strip()

    # ---- 内页舞台 + 结算页（最新版 proto）----
    proto_html = read("proto/index.html")
    stage_part, report_part = proto_html.split("<!-- ================= 终版")
    stage_block = re.search(r'<div id="stage">.*?\n</div>', stage_part, re.S).group(0)
    report_block = "<!-- ================= 终版" + report_part.split("\n<script")[0].rstrip()

    # ---- 标题页启动脚本（弹层、开场切换）----
    script_block = index_html.split("<script>", 1)[1]
    start_js = script_block.split("</script>", 1)[0].strip()
    episodes_js = read("src/episodes.js")
    episodes_css = read("src/episodes.css")
    intro_sources = {
        path.name: "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode()
        for path in sorted((ROOT / "game_assets/intro").glob("*.webp"))
    }
    intro_assets = json.dumps(intro_sources)

    # ---- 资源 ----
    print("内联资源：")
    office_uri = image_uri(ROOT / "game_assets/background/editorial_office.jpg", 1800, 76)
    panel_uri = image_uri(ROOT / "proto/assets/panel.jpg", 1400, 78)
    cast_uri = "data:image/webp;base64," + base64.b64encode(
        (ROOT / "game_assets/portrait/newsroom-cast.webp").read_bytes()
    ).decode()
    portrait_uri = "data:image/webp;base64," + base64.b64encode(
        (ROOT / "game_assets/portrait/young-publisher.webp").read_bytes()
    ).decode()
    report_logo_uri = image_uri(ROOT / "proto/assets/report-logo.png", 900)

    stage_block = stage_block.replace("../game_assets/portrait/young-publisher.webp", portrait_uri)
    report_block = report_block.replace("assets/report-logo.png", report_logo_uri)
    report_block = report_block.replace("../game_assets/portrait/young-publisher.webp", portrait_uri)

    # ---- CSS ----
    ui_css = read("proto/ui.css")
    ui_css = ui_css.replace("url(assets/office.jpg)", "var(--asset-office)")
    ui_css = ui_css.replace("url(assets/panel.jpg)", "var(--asset-panel)")

    report_css = read("proto/report.css")
    report_css = report_css.replace("url(assets/office.jpg)", "var(--asset-office)")
    report_css = report_css.replace("url(assets/panel.jpg)", "var(--asset-panel)")

    title_css = read("src/title.css")
    cover_art = (ROOT / "game_assets/background/front-desk.webp").read_bytes()
    cover_uri = "data:image/webp;base64," + base64.b64encode(cover_art).decode()
    title_css = title_css.replace("../game_assets/background/front-desk.webp", cover_uri)
    mobile_css = read("proto/mobile.css")

    extras_css = """
/* ===== 离线整合：点击开始后才进入内页 ===== */
#stage:not(.is-active) { display: none; }
"""

    # ---- JS ----
    data_js = read("src/data.js")
    engine_js = read("src/engine.js")
    checkpoint_js = read("src/checkpoint.js")
    report_js = read("proto/final-report.js")
    feedback_js = read("proto/decision-feedback.js")
    app_js = read("proto/app.js")
    app_js, replaced = re.subn(
        r"\n  initFromUrl\(\);\n\}\)\(\);\n?$",
        "\n  window.__startInnerGame = init;\n})();\n",
        app_js,
    )
    if replaced != 1:
        raise SystemExit("app.js 入口替换失败，请检查文件结尾。")

    bridge_js = """
function enterEditorial(index) {
  document.getElementById('titleScreen').style.display = 'none';
  const stage = document.getElementById('stage');
  stage.classList.add('is-active');
  window.__startInnerGame(index);
}
"""

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>雾津日报 · 报老板不好当</title>
<style>
:root {{
  --asset-office: url("{office_uri}");
  --asset-panel: url("{panel_uri}");
  --cast-atlas: url("{cast_uri}");

}}
{ui_css}
{report_css}
{title_css}
{mobile_css}
{episodes_css}
{extras_css}
</style>
</head>
<body>

{title_block}

{stage_block}

{report_block}

<script>
{data_js}
{checkpoint_js}
</script>
<script>
{engine_js}
</script>
<script>
{start_js}
{bridge_js}
</script>
<script>
{report_js}
</script>
<script>
{feedback_js}
</script>
<script>
{app_js}
</script>

<script>
window.__introAssets = {intro_assets};
document.documentElement.style.setProperty('--editor-harbor', 'url("' + window.__introAssets['01-harbor.webp'] + '")');
document.documentElement.style.setProperty('--editor-dock', 'url("' + window.__introAssets['market.webp'] + '")');
{episodes_js}
</script>
</body>
</html>
"""

    OUT.write_text(html, encoding="utf-8")
    size = OUT.stat().st_size / 1024 / 1024
    print(f"\n已生成 {OUT}  ({size:.2f} MB)")


if __name__ == "__main__":
    main()
