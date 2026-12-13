"""Create a portable, script-free comparison sheet after running check.py."""
import json
import sys
from html import escape
from pathlib import Path
from statistics import mean
from paired import comparisons

data = json.loads(Path(sys.argv[1]).read_text())
assert len(data["trials"]) == 50 and data["metadata"]["samples"] == 4
assert "SwiftShader" in data["metadata"]["renderer"]
print("""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AG+ · Columns test</title>
<style>
body{margin:auto;max-width:860px;padding:4vw;color:#183237;font:16px/1.5 system-ui;background:#fafbf7}
h1{font-size:clamp(36px,6vw,60px);line-height:1.1;letter-spacing:-.05em;margin:14px 0}
h2{margin:32px 0 8px;letter-spacing:-.04em} strong{color:#006b59} p{max-width:75ch}
table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
td,th{padding:8px 4px;text-align:right;border-bottom:1px solid #c9d3d0}
th:first-child{text-align:left}thead{color:#536865}
i{display:block;background:#9dbab7;height:12px;border-radius:2px}
.ag i{background:#007865}.ag th{color:#006b59}table:not(:last-of-type) td:nth-child(2){width:30%}
footer{font-size:13px;color:#455758;margin:28px 0}
@media(max-width:620px){table:not(:last-of-type) td:nth-child(2),table:not(:last-of-type) th:nth-child(2){display:none}table{font-size:11px}td,th{padding:6px 1px}}
@media print{*{print-color-adjust:exact}body{padding:0;font-size:13px}td,th{padding:4px}}
</style><body>
<strong>AG+ ENGINE &nbsp; / &nbsp; WEBGL 2</strong>
<h1>One scene, four engines</h1>
<p>4,608 boxes with """ + format(data["metadata"]["movers"],",") + """ moving on each draw at 320 × 180 with four samples per pixel. All 2,000 measured frames matched the corresponding reference images. Total times include a blocking pixel readback. Submission includes animation, transform updates and the draw call. All times are in milliseconds. Lower is faster.</p>
""")
maximum=max(v["total"] for group in data["summary"].values() for v in group.values())
for view,title in [("near","Close view"),("wide","Wide view")]:
    print(f"<h2>{title}</h2><table><thead><tr><th>Adapter<th>Relative time<th>Total<th>Submit<th>p95<th>Range</thead><tbody>")
    for name, row in sorted(data["summary"][view].items(),key=lambda kv:kv[1]["total"]):
        times=[mean(f["total"] for f in t[view]) for t in data["trials"] if t["mode"]==name]
        style="ag" if name=="AG+" else ""
        print(f'<tr class="{style}"><th>{escape(name)}<td><i style="width:{100*row["total"]/maximum:.2f}%"></i>'
              f'<td>{row["total"]:.2f}<td>{row["submit"]:.2f}<td>{row["p95Total"]:.2f}<td>{min(times):.1f}–{max(times):.1f}')
    print("</tbody></table>")
print("""<p>Ten trials per adapter, with balanced ordering. Total and submit columns give the median of trial means. The p95 column gives the median of trial 95th percentiles. The last column shows the range of mean total times across trials.</p>
<p>Each engine drew identical eight-corner geometry and flat emissive colors. Three single, Babylon.js and PlayCanvas submitted three material batches. Three tiles culled grid cells. AG+ culled individual boxes.</p>
<p><strong>Scope</strong> &nbsp; A short software-rendering experiment on one shared host. All trials are included. The range column shows how widely trial means varied. These measurements cannot establish real display frame rates or a ranking across games and devices.</p>""")
print("""<h2>How consistent were the differences?</h2>
<p>Each ratio divides the AG+ median total time by the other adapter’s median. Below 1 favors AG+. A 95% interval spanning 1 leaves the ranking unclear. The estimates use 10,000 paired bootstrap samples from the ten trial groups, with no adjustment for multiple comparisons.</p>
<table><thead><tr><th>AG+ vs.<th>Close<th>95% interval<th>Wide<th>95% interval</thead><tbody>""")
ratios={(view,name):(ratio,lo,hi) for view,name,ratio,lo,hi in comparisons(data)}
for name in data["summary"]["near"]:
    if name=="AG+":
        continue
    print(f"<tr><th>{escape(name)}")
    for view in ["near","wide"]:
        ratio,lo,hi=ratios[view,name]
        print(f"<td>{ratio:.3f}<td>{lo:.3f}–{hi:.3f}")
print("</tbody></table>")
print("<footer>Chromium",escape(data["browser"]), "· SwiftShader<br>", " · ".join(escape(k+" "+v) for k,v in data["versions"].items()),"</footer></body></html>")
