"""Checks the tickets, and that the SQL answers shown on the site are what the real queries return."""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SQL_REPO = Path(os.environ.get("SQL_REPO", ROOT.parent / "sql-support-cases"))
TICKETS = json.loads(subprocess.run(
    ["node", "-e", "console.log(JSON.stringify(require('./tickets.js')))"],
    cwd=ROOT, capture_output=True, check=True, encoding="utf-8").stdout)
HTML = (ROOT / "index.html").read_text(encoding="utf-8")


@pytest.mark.parametrize("ticket", TICKETS, ids=lambda t: t["id"])
def test_ticket_can_be_solved(ticket):
    assert sum(bool(c.get("right")) for c in ticket["causes"]) == 1
    assert all(c.get("why") for c in ticket["causes"] if not c.get("right")), "a wrong answer needs a reason"
    assert ticket["proof"] and set(ticket["proof"]) <= {c["id"] for c in ticket["checks"]}


def test_each_ticket_has_its_own_pc():
    pcs = [t["pc"] for t in TICKETS]
    assert len(set(pcs)) == len(pcs) and all(0 <= pc < 12 for pc in pcs)


def test_files_the_page_uses_exist():
    for path in re.findall(r'(?:src|href)="(?!https?:|#|data:)([^"]+)"', HTML):
        assert (ROOT / path).is_file(), path
    assert (ROOT / "img/share.png").is_file()


def test_every_id_the_script_uses_is_on_the_page():
    used = set(re.findall(r'\$\("#(\w+)[" ]', (ROOT / "app.js").read_text(encoding="utf-8")))
    assert used and used <= set(re.findall(r'id="(\w+)"', HTML))


def test_sql_answers_match_the_real_queries():
    if not SQL_REPO.is_dir():
        pytest.skip("sql-support-cases is not next to this folder")
    run = subprocess.run([sys.executable, "run_cases.py"], cwd=SQL_REPO, capture_output=True, check=True, encoding="utf-8")
    real = {name: [line.split() for line in body.strip().splitlines()]
            for name, body in re.findall(r"== (\w+)\n(.*?)(?=\n== |\Z)", run.stdout, re.S)}
    checked = 0
    for check in next(t for t in TICKETS if t["id"] == "sales")["checks"]:
        case = re.search(r"cases/(\w+)\.sql", check["cmd"])
        if case:
            assert [line.split() for line in check["out"].splitlines()] == real[case[1]]
            checked += 1
    assert checked == 3


def test_search_engines_can_read_who_this_is():
    import json
    import re
    from pathlib import Path
    from xml.etree import ElementTree

    root = Path(__file__).parents[1]
    page = (root / "index.html").read_text(encoding="utf-8")
    block = re.search(r'<script type="application/ld\+json">(.*?)</script>', page, re.S)
    person = json.loads(block[1])["mainEntity"]
    assert person["name"] in page.split("</title>")[0]
    # Every certificate given to search engines must also be on the page itself.
    visible = page.split("</head>")[1]
    for credential in person["hasCredential"]:
        assert credential["name"] in visible
    home = ElementTree.parse(root / "sitemap.xml").getroot()[0][0].text
    assert f'rel="canonical" href="{home}"' in page
