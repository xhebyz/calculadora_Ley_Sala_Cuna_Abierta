"""Import the official SUBDERE CUT XLS. Requires xlrd."""
import json
import sys
from pathlib import Path

import xlrd

sheet = xlrd.open_workbook(sys.argv[1]).sheet_by_index(0)
regions, provinces, communes = {}, {}, []
for index in range(1, sheet.nrows):
    region, name, _, province, province_name, code, commune = (
        str(cell).strip() for cell in sheet.row_values(index)
    )
    regions.setdefault(region, {"code": region, "name": name, "provinces": []})
    if province not in provinces:
        provinces[province] = region
        regions[region]["provinces"].append({"code": province, "name": province_name})
    communes.append({"code": code, "name": commune, "province": province})

assert (len(regions), len(provinces), len(communes)) == (16, 56, 346)
assert len({item["code"] for item in communes}) == len(communes)
data = Path(__file__).resolve().parents[1] / "src" / "data"
for name, rows in (("regions", list(regions.values())), ("communes", communes)):
    (data / f"{name}.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
