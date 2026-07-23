# coding=utf-8
import re

with open('web/frontend/frontend/app.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace desktop size
old_css = """#novaMascotWrapper {
  display: none;
  pointer-events: auto;
  position: relative;
  width: 130px;
  height: 160px;"""
new_css = """#novaMascotWrapper {
  display: none;
  pointer-events: auto;
  position: relative;
  width: 160px;
  height: 195px;"""

# Replace mobile size
old_mobile = "#novaMascotWrapper { width: 105px; height: 130px; display: none; }"
new_mobile = "#novaMascotWrapper { width: 125px; height: 155px; display: none; }"

html = html.replace(old_css, new_css)
html = html.replace(old_mobile, new_mobile)

with open('web/frontend/frontend/app.html', 'w', encoding='utf-8') as f:
    f.write(html)
