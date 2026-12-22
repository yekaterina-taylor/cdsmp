"""Regenerate the WordPress files from the main site.
Run from the repository folder:  python3 tools/build-wordpress.py
Creates wp-embed.css (styles scoped to #cdsmp) and wordpress-snippet.html."""
import re

SITE = 'https://yekaterina-taylor.github.io/cdsmp'
S = '#cdsmp'

css = open('styles.css').read()
css = re.sub(r'/\* @site-only:start \*/.*?/\* @site-only:end \*/', '', css, flags=re.S)
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

def prefix(selectors):
    out = []
    for s in selectors.split(','):
        s = s.strip()
        if not s or s == 'html':
            continue
        if s in (':root', 'body'):
            out.append(S)
        elif s == '*':
            out += [S, S + ' *']
        else:
            out.append(f'{S} {s}')
    return ', '.join(out)

def scope(block):
    # rules with an empty selector list (e.g. "html {...}") are dropped
    def rule(m):
        sel = prefix(m.group(1))
        return f'{sel} {{{m.group(2)}}}\n' if sel else ''
    return re.sub(r'([^{}@]+)\{([^{}]*)\}', rule, block)

result = []
pos = 0
for m in re.finditer(r'@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}', css):
    result.append(scope(css[pos:m.start()]))
    # width @media → @container so the layout adapts to the WordPress content width;
    # other media queries (e.g. prefers-reduced-motion) stay as @media
    kind = '@container cdsmp' if 'width' in m.group(1) else '@media'
    result.append(f'{kind}{m.group(1)}{{\n{scope(m.group(2))}}}\n')
    pos = m.end()
result.append(scope(css[pos:]))

extra = f'''
/* WordPress theme guards */
{S} {{ container-type: inline-size; container-name: cdsmp; text-align: left; }}
{S} h1, {S} h2, {S} h3 {{ text-transform: none; }}
{S} h1, {S} h2 {{ font-family: var(--serif); }}
{S} .stats strong {{ color: var(--gold); }}
{S} a.btn, {S} .contact-list a, {S} .hero-trust {{ text-decoration: none; }}
{S} .register h2 {{ color: #fff; }}
{S} p {{ margin-top: 0; }}
{S} ul, {S} ol {{ margin-left: 0; }}
{S} .btn {{ line-height: 1; text-decoration: none; }}
{S} .btn-primary, {S} .btn-primary:hover {{ color: #fff; }}
{S} section {{ margin: 0; }}
'''
open('wp-embed.css', 'w').write('/* AUTO-GENERATED from styles.css by tools/build-wordpress.py. Do not edit by hand. */\n' + ''.join(result) + extra)

html = open('index.html').read()
body = html[html.index('<!-- WP:START -->') + 17:html.index('<!-- WP:END -->')].strip()
# make relative image paths absolute so they load inside WordPress
body = re.sub(r'(src|href)="(?!https?:|#|mailto:|tel:|data:)([^"]+)"', lambda m: f'{m.group(1)}="{SITE}/{m.group(2)}"', body)
fonts = re.search(r'<link href="(https://fonts\.googleapis\.com[^"]+)"', html).group(1)
snippet = f'''<!-- CDSMP pre-registration page. Paste into a WordPress "Custom HTML" block.
     Classes are edited in classes.js on GitHub and load from {SITE}/ -->
<link rel="stylesheet" href="{fonts}">
<link rel="stylesheet" href="{SITE}/wp-embed.css">
<div id="cdsmp">
{body}
</div>
<script src="{SITE}/classes.js"></script>
<script src="{SITE}/app.js"></script>
'''
snippet = re.sub(r'\n\s*\n', '\n', snippet)  # blank lines make WordPress add <p> tags
open('wordpress-snippet.html', 'w').write(snippet)
print('Built wp-embed.css and wordpress-snippet.html')
