"""Gera tg/portfolio.pdf a partir do index.html, com o conteúdo dos popups aberto.

Uso (na raiz do repositório):
    python3 tg/gerar_portfolio_pdf.py

Precisa de um Chromium headless; por padrão usa o do Playwright em ~/.cache/ms-playwright.
Margens no padrão ABNT (3 cm em cima e à esquerda, 2 cm embaixo e à direita), para o
PDF entrar no Apêndice A do TG com a numeração no canto superior direito.
"""
import glob
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "index.html")
PRINT = os.path.join(ROOT, "print.html")
OUT = os.path.join(ROOT, "tg", "portfolio.pdf")

src = open(SITE, encoding="utf-8").read()


def section(id_):
    return re.search(r'<(section|footer)[^>]*id="%s".*?</\1>' % id_, src, re.S).group(0)


def dialog(id_):
    return re.search(r'<dialog[^>]*id="%s".*?</dialog>' % id_, src, re.S).group(0)


def card_image(id_):
    m = re.search(r'<article[^>]*>(?:(?!</article>).)*data-dialog="%s"(?:(?!</article>).)*</article>' % id_, src, re.S)
    return re.search(r'<img [^>]*>', m.group(0)).group(0)


def clean(h):
    h = re.sub(r'<span class="sr-only">.*?</span>', '', h, flags=re.S)
    h = re.sub(r'\sloading="lazy"', '', h)
    h = re.sub(r'<button[^>]*>.*?</button>', '', h, flags=re.S)
    h = h.replace('<details>', '<details open>')
    # vídeos viram o primeiro quadro da versão em GIF
    h = re.sub(r'<video [^>]*src="([^"]+)\.mp4"[^>]*aria-label="([^"]*)"[^>]*>(?:\s*</video>)?',
               lambda m: f'<img src="{m.group(1)}.gif" alt="{m.group(2)}">', h)
    h = re.sub(r'\starget="_blank"|\srel="noopener"', '', h)
    return h


def project(id_, with_cover):
    d = dialog(id_)
    kicker = re.search(r'<p class="project-kicker">(.*?)</p>', d, re.S).group(1)
    content = clean(re.search(r'<div class="project-content">(.*)</div>\s*</dialog>', d, re.S).group(1))
    content = re.sub(r'(<h2 class="project-name")', f'<p class="kicker">{kicker}</p>\n\\1', content, count=1)
    if with_cover:
        cover = clean(card_image(id_))
        content = re.sub(r'(<p class="project-lead">.*?</p>)', r'\1' + f'\n<div class="project-figure cover">{cover}</div>',
                         content, count=1, flags=re.S)
    return f'<article class="project">{content}</article>\n'


sobre = clean(re.search(r'<div class="history-content[^"]*">(.*?)</div>', section("sobre"), re.S).group(1))

formacao = ""
for card in re.findall(r'<article class="card[^"]*">(.*?)</article>', section("formacao"), re.S):
    t = clean(card)
    g = lambda cls: re.search(r'<[ph]\d? class="%s">(.*?)</' % cls, t).group(1)
    formacao += (f'<div class="entry"><p class="entry-title">{g("card-title")}</p>'
                 f'<p class="entry-meta">{g("card-institution")} · {g("card-period")}</p>'
                 f'<p>{g("card-description")}</p></div>\n')

exp = ""
for item in re.findall(r'<li class="experience-item[^"]*">(.*?)</li>', section("experiencia"), re.S):
    t = clean(item)
    g = lambda cls: re.search(r'<p class="%s">(.*?)</p>' % cls, t).group(1)
    exp += (f'<div class="entry"><p class="entry-title">{g("experience-company")}</p>'
            f'<p class="entry-meta">{g("experience-date")}</p><p>{g("experience-role")}</p></div>\n')

LABELS = {'mailto:': 'E-mail', 'linkedin': 'LinkedIn', 'gitlab': 'GitLab', 'github': 'GitHub',
          'instagram': 'Instagram', 'x.com': 'X'}
contato = ""
for href, inner in re.findall(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', section("contato"), re.S):
    if not re.sub(r'<[^>]+>|\s', '', inner):
        continue
    label = next((v for k, v in LABELS.items() if k in href), 'Link')
    contato += f'<li><b>{label}:</b> <a href="{href}">{href.replace("mailto:", "")}</a></li>\n'

academic = "".join(project(f"projeto-{i}", True) for i in range(1, 7))
professional = "".join(project(f"trabalho-{i}", False) for i in range(1, 4))

CSS = """
@page { size: A4; margin: 3cm 2cm 2cm 3cm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, 'Helvetica Neue', Arial, sans-serif; font-size: 10.5pt; line-height: 1.55; color: #1d1d1f; margin: 0; }
a { color: #1d4ed8; text-decoration: none; word-break: break-word; }
p { margin: 0 0 0.6em; text-align: justify; hyphens: auto; }
h1, h2, h3, h4, h5 { line-height: 1.25; break-after: avoid; }
img { max-width: 100%; height: auto; }
.cover-page { height: 24.5cm; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; break-after: page; }
.cover-page img.photo { width: 5.2cm; height: 6.5cm; object-fit: cover; border-radius: 10px; margin-bottom: 1.2cm; }
.cover-page h1 { font-size: 26pt; margin: 0 0 0.2em; }
.cover-page .subtitle { font-size: 13pt; color: #555; margin: 0 0 1.4cm; text-align: center; }
.cover-page .links { font-size: 10pt; color: #444; text-align: center; }
.cover-page .links p { text-align: center; margin: 0.15em 0; }
.part { break-before: page; }
.part > h2.part-title { font-size: 18pt; border-bottom: 2px solid #1d4ed8; padding-bottom: 0.2em; margin: 0 0 0.8em; }
h3.block-title { font-size: 13pt; margin: 1.2em 0 0.5em; }
.entry { margin-bottom: 0.7em; break-inside: avoid; }
.entry-title { font-weight: 600; margin: 0; }
.entry-meta { color: #666; font-size: 9.5pt; margin: 0 0 0.2em; }
.project { break-before: page; }
.part + .project { break-before: avoid; margin-top: 1.2em; }
.kicker { color: #1d4ed8; font-weight: 600; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .03em; margin: 0 0 0.2em; text-align: left; }
.project-name { font-size: 18pt; margin: 0 0 0.3em; }
.project-lead { font-size: 11pt; color: #444; font-style: italic; }
.project-section { font-size: 13pt; margin: 1.1em 0 0.5em; border-bottom: 1px solid #ddd; padding-bottom: 0.15em; }
.project-skills { font-size: 11.5pt; margin: 1em 0 0.4em; }
.project-figure { text-align: center; margin: 0.6em 0 1em; break-inside: avoid; }
.project-figure img { max-height: 9.5cm; border: 1px solid #ddd; border-radius: 6px; }
.project-figure.cover img { max-height: 10cm; }
.project-figure p { text-align: center; font-size: 9pt; color: #555; margin: 0 0 0.3em; }
.project-tech { margin: 0.6em 0 0.8em; }
.project-tech-title { font-size: 10.5pt; margin: 0 0 0.3em; }
.project-tech-list { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 4px 6px; }
.project-tech-list li { display: inline-flex; align-items: center; gap: 4px; font-size: 9pt; border: 1px solid #ddd; border-radius: 999px; padding: 1px 8px; }
.tech-icon { width: 11px; height: 11px; fill: currentColor; }
details { margin: 0 0 0.6em; }
details > summary { list-style: none; font-weight: 600; font-size: 10.5pt; margin: 0.6em 0 0.3em; }
details > summary::-webkit-details-marker { display: none; }
.project-links, .card-links { display: none; }
ul.contacts { list-style: none; padding: 0; }
ul.contacts li { margin: 0.25em 0; }
pre, code { font-size: 9pt; white-space: pre-wrap; }
"""

doc = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Portfólio - Luiz Henrique Rabello Ferreira</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<section class="cover-page">
<img class="photo" src="assets/Luiz.jpg" alt="Foto de Luiz Ferreira">
<h1>Luiz Henrique Rabello Ferreira</h1>
<p class="subtitle">Portfólio de projetos</p>
<div class="links">
<p>Versão online: <a href="https://luizhrferreira.github.io/portfolio/">luizhrferreira.github.io/portfolio</a></p>
<p>Repositório: <a href="https://github.com/LuizHRFerreira/portfolio">github.com/LuizHRFerreira/portfolio</a></p>
</div>
</section>
<section class="part" style="break-before:auto">
<h2 class="part-title">Sobre mim</h2>
{sobre}
<h3 class="block-title">Formação</h3>
{formacao}
<h3 class="block-title">Experiência</h3>
{exp}
<h3 class="block-title">Contato</h3>
<ul class="contacts">{contato}</ul>
</section>
<section class="part"><h2 class="part-title">Projetos acadêmicos (API)</h2>
<p>Os seis projetos de Aprendizagem por Projetos Integrados desenvolvidos na Fatec São José dos Campos, do 1º ao 6º semestre, com a introdução, as contribuições individuais e os aprendizados de cada um.</p>
</section>
{academic}
<section class="part"><h2 class="part-title">Projetos profissionais</h2>
<p>Projetos desenvolvidos na Pandô APPs e na Your ID INC.</p>
</section>
{professional}
</body></html>
"""

open(PRINT, "w", encoding="utf-8").write(doc)
chrome = os.environ.get("CHROME") or next(iter(sorted(glob.glob(os.path.expanduser(
    "~/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell")))), "chromium")
try:
    subprocess.run([chrome, "--headless", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer",
                    "--virtual-time-budget=20000", f"--print-to-pdf={OUT}", "file://" + PRINT],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
finally:
    os.remove(PRINT)
print("gerado:", OUT)
