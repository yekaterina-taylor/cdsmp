"""Builds the Elementor version of the CDSMP page.

Run from the repository folder:  python3 tools/elementor/build.py
Writes:
  wordpress/cdsmp-elementor-template.json  -> import in WordPress: Templates > Saved Templates > Import Templates
  wordpress/preview.html                   -> rough local preview of the same layout
Text comes from index.html and classes.js so the WordPress page matches the live site.
"""
import hashlib, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'wordpress')
SITE = 'https://yekaterina-taylor.github.io/cdsmp'
SITE_HTML = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

def site_text(pattern):
    m = re.search(pattern, SITE_HTML, re.S)
    if not m:
        raise SystemExit('Text not found on the site: ' + pattern)
    return m.group(1).strip()

# ---------- element helpers ----------
_n = [0]
def _id():
    _n[0] += 1
    return hashlib.md5(f'cdsmp-{_n[0]}'.encode()).hexdigest()[:7]

def widget(kind, settings, css=''):
    if css:
        settings['_css_classes'] = css
    return {'id': _id(), 'elType': 'widget', 'widgetType': kind, 'settings': settings, 'elements': [], 'isInner': False}

def column(widgets, size=100, css='', tablet=None, inner=False):
    s = {'_column_size': size, '_inline_size': size if size not in (100, 50, 33) else None}
    if tablet:
        s['_inline_size_tablet'] = tablet
    if css:
        s['css_classes'] = css
    return {'id': _id(), 'elType': 'column', 'settings': s, 'elements': widgets, 'isInner': inner}

def section(columns, css='', anchor='', inner=False, stretch=False, width=1180):
    s = {'gap': 'no', 'css_classes': ('cdsmp ' + css).strip() if not inner else css}
    if not inner:
        s.update({'layout': 'boxed', 'content_width': {'unit': 'px', 'size': width, 'sizes': []}})
        if stretch:
            s['stretch_section'] = 'section-stretched'
    if anchor:
        s['_element_id'] = anchor
    for c in columns:
        c['isInner'] = inner
    return {'id': _id(), 'elType': 'section', 'settings': s, 'elements': columns, 'isInner': inner}

def heading(text, tag='h2', css=''):
    return widget('heading', {'title': text, 'header_size': tag}, css)

def text(html_text, css=''):
    return widget('text-editor', {'editor': html_text}, css)

def button(label, url, css='', icon=None):
    s = {'text': label, 'link': {'url': url, 'is_external': '', 'nofollow': '', 'custom_attributes': ''}, 'align': 'justify' if 'cdsmp-full' in css else 'left'}
    if icon:
        s.update({'selected_icon': {'value': icon, 'library': 'fa-solid'}, 'icon_align': 'left'})
    return widget('button', s, css)

def icon_list(items, css='', inline=False):
    rows = []
    for it in items:
        if isinstance(it, str):
            it = {'text': it}
        row = {'text': it['text'], '_id': _id()}
        row['selected_icon'] = {'value': it.get('icon', ''), 'library': 'fa-solid' if it.get('icon') else ''}
        if it.get('url'):
            row['link'] = {'url': it['url'], 'is_external': '', 'nofollow': ''}
        rows.append(row)
    s = {'icon_list': rows}
    if inline:
        s['view'] = 'inline'
    return widget('icon-list', s, css)

def icon_box(icon, title, desc, css=''):
    return widget('icon-box', {'selected_icon': {'value': icon, 'library': 'fa-solid'}, 'title_text': title, 'description_text': desc,
                               'position': 'left', 'title_size': 'h3'}, css)

def image(url, alt, css=''):
    return widget('image', {'image': {'url': url, 'id': '', 'alt': alt, 'source': 'library'}, 'image_size': 'full'}, css)

def toggle(items, css=''):
    return widget('toggle', {'tabs': [{'tab_title': q, 'tab_content': a, '_id': _id()} for q, a in items],
                             'selected_icon': {'value': 'fas fa-chevron-down', 'library': 'fa-solid'},
                             'selected_active_icon': {'value': 'fas fa-chevron-up', 'library': 'fa-solid'}, 'icon_align': 'right'}, css)

def html_widget(code, css=''):
    return widget('html', {'html': code}, css)

# ---------- content ----------
CLASSES_JS = open(os.path.join(ROOT, 'classes.js'), encoding='utf-8').read()
def parse_classes(js):
    body = js[js.index('const CLASSES'):]
    out = []
    for block in re.findall(r'\{(.*?)\n\s*\}', body, re.S):
        c = dict(re.findall(r"(\w+):\s*'([^']*)'", block))
        w = re.search(r'weeks:\s*(\d+)', block)
        if w:
            c['weeks'] = w.group(1)
        if c.get('name'):
            out.append(c)
    return out
CLASSES = [c for c in parse_classes(CLASSES_JS) if c.get('status', 'open') == 'open']

def class_card(c):
    zoom = c.get('format', '').lower() == 'zoom'
    rows = []
    if c.get('startDate'): rows.append({'icon': 'far fa-calendar-alt', 'text': 'Starts ' + c['startDate']})
    if c.get('time'): rows.append({'icon': 'far fa-clock', 'text': c['time']})
    if c.get('weeks'): rows.append({'icon': 'fas fa-redo-alt', 'text': c['weeks'] + ' weeks, once a week'})
    rows.append({'icon': 'fas fa-video' if zoom else 'fas fa-map-marker-alt', 'text': 'Online on Zoom' if zoom else c.get('location', '')})
    if c.get('language'): rows.append({'icon': 'fas fa-globe', 'text': 'Taught in ' + c['language']})
    ws = [heading(c.get('format', ''), 'p', 'cdsmp-tag'), heading(c['name'], 'h3', 'cdsmp-class-name'), icon_list(rows, 'cdsmp-class-details')]
    if c.get('note'):
        ws.append(text('<p>' + c['note'] + '</p>', 'cdsmp-class-note'))
    ws.append(button('Pre-register', '#register', 'cdsmp-btn cdsmp-full cdsmp-prereg'))
    return column(ws, 33, 'cdsmp-card cdsmp-class')

form_html = SITE_HTML[SITE_HTML.index('<form id="regForm"'):SITE_HTML.index('</form>') + 7]
form_js = open(os.path.join(HERE, 'form.js'), encoding='utf-8').read().strip()
css = open(os.path.join(HERE, 'elementor.css'), encoding='utf-8').read().strip()
fonts = site_text(r'<link href="(https://fonts\.googleapis\.com[^"]+)"')
one_block = lambda s: '\n'.join(l for l in s.split('\n') if l.strip())

style_widget = html_widget(one_block(f'<link rel="stylesheet" href="{fonts}">\n<style>\n{css}\n</style>'), 'cdsmp-style')

FAQ = [
    ('Who is Monitor My Health?', site_text(r'<summary>Who is Monitor My Health\?</summary>\s*(<p>.*?</p>)')),
    ('What topics are taught?', site_text(r'<summary>What topics are taught\?</summary>\s*(.*?)\s*</details>')),
    ('Who leads the classes?', site_text(r'<summary>Who leads the classes\?</summary>\s*(<p>.*?</p>)')),
    ('What is the evidence behind this program?', site_text(r'<summary>What is the evidence behind this program\?</summary>\s*(<p>.*?</p>)')),
    ('Does the program replace my current treatment or other programs?', site_text(r'<summary>Does the program replace[^<]*</summary>\s*(<p>.*?</p>)')),
    ('How much time does it take?', site_text(r'<summary>How much time does it take\?</summary>\s*(<p>.*?</p>)')),
    ('What do I need for a Zoom class?', site_text(r'<summary>What do I need for a Zoom class\?</summary>\s*(<p>.*?</p>)')),
    ('Does it cost anything?', site_text(r'<summary>Does it cost anything\?</summary>\s*(<p>.*?</p>)')),
    ('Who can get the $20 gift card?*', site_text(r'<summary>Who can get the \$20 gift card\?\*</summary>\s*(<p>.*?</p>)')),
    ('What happens after I pre-register?', site_text(r'<summary>What happens after I pre-register\?</summary>\s*(<p>.*?</p>)')),
]
FAQ = [(q, re.sub(r'\s*\n\s*', '\n', a)) for q, a in FAQ]

page = [
    # Hero
    section([
        column([
            style_widget,
            heading('Free 6-week health program', 'p', 'cdsmp-kicker-hero'),
            heading('Take charge of your health.', 'h1', 'cdsmp-h1'),
            heading('Are you or someone you care for living with a chronic condition?', 'p', 'cdsmp-hero-q'),
            icon_list(['Asthma', 'Arthritis', 'Depression', 'Diabetes', 'High blood pressure', 'Obesity', 'Other chronic conditions'], 'cdsmp-chips', inline=True),
            text('<p>Join our free workshop to learn how to manage symptoms, improve your well-being, and build healthier habits.</p>', 'cdsmp-lead'),
            icon_list([{'icon': 'fas fa-check', 'text': 'Evidence-based program developed at Stanford University'},
                       {'icon': 'fas fa-check', 'text': 'Caregivers are welcome to participate'}], 'cdsmp-checks'),
        ], 58, 'cdsmp-hero-copy', tablet=100),
        column([
            image(SITE + '/hero-walk.jpg', 'Two smiling older adults walking together outdoors', 'cdsmp-photo'),
            heading('In-person and Zoom classes available', 'p', 'cdsmp-next'),
            text('<p><strong>$20</strong> gift card when you complete the program</p>', 'cdsmp-gift'),
            button('Find a free class', '#classes', 'cdsmp-btn cdsmp-full cdsmp-cta1'),
            button('Call (203) 361-6642', 'tel:+12033616642', 'cdsmp-btn cdsmp-full cdsmp-ghost', 'fas fa-phone-alt'),
        ], 42, 'cdsmp-hero-side', tablet=100),
    ], 'cdsmp-hero', stretch=True),

    # Stats
    section([
        column([heading('6', 'p', 'cdsmp-stat-num'), heading('weekly sessions', 'p', 'cdsmp-stat-label')], 25, 'cdsmp-stat'),
        column([heading('2½ hrs', 'p', 'cdsmp-stat-num'), heading('per session', 'p', 'cdsmp-stat-label')], 25, 'cdsmp-stat'),
        column([heading('$0', 'p', 'cdsmp-stat-num'), heading('cost to join', 'p', 'cdsmp-stat-label')], 25, 'cdsmp-stat'),
        column([heading('$20', 'p', 'cdsmp-stat-num'), text('<p>gift card for eligible graduates<a class="footnote-link" href="#faq">*</a></p>', 'cdsmp-stat-label')], 25, 'cdsmp-stat'),
    ], 'cdsmp-stats', stretch=True),

    # How it works
    section([column([
        heading('How it works', 'p', 'cdsmp-kicker'),
        heading(site_text(r'<p class="kicker">How it works</p>\s*<h2>(.*?)</h2>'), 'h2', 'cdsmp-h2'),
        text('<p>' + site_text(r'<p class="kicker">How it works</p>.*?<p class="section-sub">(.*?)</p>') + '</p>', 'cdsmp-sub'),
        section([
            column([heading('1', 'p', 'cdsmp-step-num'), heading('Choose a class', 'h3', 'cdsmp-h3'), text('<p>Pick a day and time that fits your schedule, online on Zoom or in person.</p>', 'cdsmp-muted')], 33, 'cdsmp-step'),
            column([heading('2', 'p', 'cdsmp-step-num'), heading('Meet once a week', 'h3', 'cdsmp-h3'), text('<p>Join a small group for six weekly sessions led by trained facilitators.</p>', 'cdsmp-muted')], 33, 'cdsmp-step'),
            column([heading('3', 'p', 'cdsmp-step-num'), heading('Build your own plan', 'h3', 'cdsmp-h3'), text('<p>Set small, realistic goals each week and leave with skills you can keep using.</p>', 'cdsmp-muted')], 33, 'cdsmp-step'),
        ], 'cdsmp-steps', inner=True),
    ])], 'cdsmp-section', 'program'),

    # Eligibility
    section([
        column([
            heading('Who can join', 'p', 'cdsmp-kicker'),
            heading('Is this program right for you?', 'h2', 'cdsmp-h2'),
            text('<p>' + site_text(r'(The program is open to Connecticut[^<]*)') + '</p>', 'cdsmp-sub'),
        ], 50, 'cdsmp-elig-text', tablet=100),
        column([
            heading("You're eligible if you live in Connecticut and are:", 'p', 'cdsmp-elig-title'),
            icon_box('fas fa-user', '60 years of age or older,<br>living&nbsp;with', 'any chronic physical or mental health condition', 'cdsmp-elig cdsmp-elig-60'),
            heading('or', 'p', 'cdsmp-or'),
            icon_box('fas fa-wheelchair', 'Under 60 and living with a disability,<br>living&nbsp;with', 'any chronic physical or mental health condition', 'cdsmp-elig'),
            heading('or', 'p', 'cdsmp-or'),
            icon_box('fas fa-heart', 'A caregiver for someone who qualifies', 'an adult 60 or older with a chronic condition, or an adult under 60 with a disability and a chronic condition', 'cdsmp-elig'),
        ], 50, 'cdsmp-elig-card', tablet=100),
    ], 'cdsmp-section cdsmp-tint', 'eligibility', stretch=True),

    # Classes
    section([column([
        heading('Upcoming classes', 'p', 'cdsmp-kicker'),
        heading(site_text(r'<p class="kicker">Upcoming classes</p>\s*<h2>(.*?)</h2>'), 'h2', 'cdsmp-h2'),
        text('<p>' + site_text(r'<p class="kicker">Upcoming classes</p>.*?<p class="section-sub">(.*?)</p>') + '</p>', 'cdsmp-sub'),
        icon_list([{'icon': 'fas fa-gift', 'text': site_text(r'<p class="incentive-note">.*?</svg>(.*?)</p>')}], 'cdsmp-incentive'),
        section([class_card(c) for c in CLASSES], 'cdsmp-cards', inner=True),
        section([
            column([heading("Don't see a class that works for you?", 'h3', 'cdsmp-notify-title'),
                    text('<p>New workshops are added regularly throughout Connecticut. Sign up to be notified about upcoming classes in your community.</p>', 'cdsmp-notify-text')], 66, 'cdsmp-notify-copy'),
            column([button('Notify me about new classes', '#register', 'cdsmp-btn cdsmp-notify')], 34, 'cdsmp-notify-action'),
        ], 'cdsmp-notify-box', inner=True),
    ])], 'cdsmp-section', 'classes'),

    # Benefits
    section([column([
        heading("What you'll gain", 'p', 'cdsmp-kicker'),
        heading('Feel better every day.', 'h2', 'cdsmp-h2 cdsmp-head-gap'),
        section([
            column([icon_box('fas fa-bolt', 'Have more energy', 'Learn ways to manage fatigue.', 'cdsmp-benefit')], 33),
            column([icon_box('fas fa-moon', 'Sleep better', 'Develop healthier sleep habits.', 'cdsmp-benefit')], 33),
            column([icon_box('fas fa-heartbeat', 'Manage your symptoms', 'Learn strategies for managing pain and discomfort.', 'cdsmp-benefit')], 33),
        ], 'cdsmp-benefits', inner=True),
        section([
            column([icon_box('far fa-smile', 'Feel more positive', 'Better manage stress and difficult emotions.', 'cdsmp-benefit')], 33),
            column([icon_box('fas fa-walking', 'Stay active', 'Build confidence in being physically active.', 'cdsmp-benefit')], 33),
            column([icon_box('fas fa-users', 'Feel supported', 'Connect with others facing similar challenges.', 'cdsmp-benefit')], 33),
        ], 'cdsmp-benefits', inner=True),
    ])], 'cdsmp-section cdsmp-tint', 'benefits', stretch=True),

    # FAQ
    section([column([
        heading('Questions', 'p', 'cdsmp-kicker'),
        heading('Frequently asked questions', 'h2', 'cdsmp-h2 cdsmp-head-gap'),
        toggle(FAQ, 'cdsmp-faq'),
    ])], 'cdsmp-section', 'faq', width=860),

    # Register
    section([
        column([
            heading('Pre-register', 'p', 'cdsmp-kicker cdsmp-kicker-gold'),
            heading('Save your spot', 'h2', 'cdsmp-h2 cdsmp-h2-light'),
            text('<p>Fill out this short form to reserve your spot.</p>', 'cdsmp-register-sub'),
            icon_list([{'icon': 'fas fa-phone-alt', 'text': '(203) 361-6642', 'url': 'tel:+12033616642'},
                       {'icon': 'fas fa-envelope', 'text': site_text(r'href="mailto:([^"]+)"'), 'url': 'mailto:' + site_text(r'href="mailto:([^"]+)"')}], 'cdsmp-contact'),
        ], 40, 'cdsmp-register-intro', tablet=100),
        column([html_widget(one_block(form_html + '\n<script>\n' + form_js + '\n</script>'), 'cdsmp-form-widget')], 60, 'cdsmp-register-form', tablet=100),
    ], 'cdsmp-register', 'register', stretch=True),
]

template = {'version': '0.4', 'title': 'CDSMP pre-registration page', 'type': 'page',
            'page_settings': {'page_template': 'elementor_header_footer'}, 'content': page}
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'cdsmp-elementor-template.json'), 'w', encoding='utf-8') as f:
    json.dump(template, f, ensure_ascii=False, indent=1)
print('Wrote wordpress/cdsmp-elementor-template.json')

# ---------- rough preview: renders the same tree the way Elementor does ----------
def render(el):
    s = el['settings']
    if el['elType'] == 'section':
        cls = 'elementor-section ' + ('elementor-inner-section' if el['isInner'] else 'elementor-top-section') + ' elementor-element elementor-section-boxed elementor-section-height-default ' + s.get('css_classes', '')
        if s.get('stretch_section'): cls += ' elementor-section-stretched'
        style = f"--cw:{s['content_width']['size']}px" if 'content_width' in s else ''
        idattr = f' id="{s["_element_id"]}"' if s.get('_element_id') else ''
        return f'<section class="{cls}"{idattr} style="{style}"><div class="elementor-container elementor-column-gap-no">' + ''.join(render(c) for c in el['elements']) + '</div></section>'
    if el['elType'] == 'column':
        w = s.get('_inline_size') or s['_column_size']
        tw = s.get('_inline_size_tablet')
        return f'<div class="elementor-column elementor-col-{s["_column_size"]} elementor-element {s.get("css_classes","")}" style="--w:{w}%;{"--tw:%s%%" % tw if tw else ""}"><div class="elementor-widget-wrap elementor-element-populated">' + ''.join(render(c) for c in el['elements']) + '</div></div>'
    t = el['widgetType']
    inner = ''
    icon = lambda v: f'<i aria-hidden="true" class="{v["value"]}"></i>' if v and v.get('value') else ''
    if t == 'heading':
        tag = s['header_size']; inner = f'<{tag} class="elementor-heading-title elementor-size-default">{s["title"]}</{tag}>'
    elif t == 'text-editor':
        inner = s['editor']
    elif t == 'button':
        al = 'elementor-align-' + s['align']
        ic = f'<span class="elementor-button-icon">{icon(s.get("selected_icon"))}</span>' if s.get('selected_icon') else ''
        inner = f'<div class="elementor-button-wrapper"><a class="elementor-button elementor-button-link elementor-size-sm" href="{s["link"]["url"]}"><span class="elementor-button-content-wrapper">{ic}<span class="elementor-button-text">{s["text"]}</span></span></a></div>'
        el['_extra'] = al
    elif t == 'icon-list':
        inl = s.get('view') == 'inline'
        items = ''
        for r in s['icon_list']:
            ic = f'<span class="elementor-icon-list-icon">{icon(r["selected_icon"])}</span>' if r['selected_icon'].get('value') else ''
            body = ic + f'<span class="elementor-icon-list-text">{r["text"]}</span>'
            if r.get('link'): body = f'<a href="{r["link"]["url"]}">{body}</a>'
            items += f'<li class="elementor-icon-list-item{" elementor-inline-item" if inl else ""}">{body}</li>'
        inner = f'<ul class="elementor-icon-list-items{" elementor-inline-items" if inl else ""}">{items}</ul>'
    elif t == 'icon-box':
        inner = f'<div class="elementor-icon-box-wrapper"><div class="elementor-icon-box-icon"><span class="elementor-icon">{icon(s["selected_icon"])}</span></div><div class="elementor-icon-box-content"><h3 class="elementor-icon-box-title"><span>{s["title_text"]}</span></h3><p class="elementor-icon-box-description">{s["description_text"]}</p></div></div>'
        el['_extra'] = 'elementor-position-left elementor-view-default'
    elif t == 'image':
        inner = f'<img src="{s["image"]["url"]}" alt="{html.escape(s["image"]["alt"])}">'
    elif t == 'toggle':
        items = ''.join(f'<div class="elementor-toggle-item"><div class="elementor-tab-title" role="button" tabindex="0"><span class="elementor-toggle-icon elementor-toggle-icon-right"><span class="elementor-toggle-icon-closed">{icon(s["selected_icon"])}</span><span class="elementor-toggle-icon-opened">{icon(s["selected_active_icon"])}</span></span><a class="elementor-toggle-title" tabindex="0">{q}</a></div><div class="elementor-tab-content elementor-clearfix" style="display:none">{a}</div></div>' for q, a in [(x['tab_title'], x['tab_content']) for x in s['tabs']])
        inner = f'<div class="elementor-toggle">{items}</div>'
    elif t == 'html':
        inner = s['html']
    return f'<div class="elementor-element elementor-widget elementor-widget-{t} {el.get("_extra","")} {s.get("_css_classes","")}"><div class="elementor-widget-container">{inner}</div></div>'

preview_base = open(os.path.join(HERE, 'preview-base.css'), encoding='utf-8').read()
preview = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CDSMP Elementor preview</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
<style>{preview_base}</style></head><body class="elementor-page">
<header class="mock-theme">Your site header and menu</header>
<div class="elementor">{''.join(render(s) for s in page)}</div>
<footer class="mock-theme">Your site footer</footer>
<script>document.querySelectorAll('.elementor-tab-title').forEach(t=>t.addEventListener('click',()=>{{const c=t.nextElementSibling;const o=c.style.display!=='none';c.style.display=o?'none':'block';t.classList.toggle('elementor-active',!o);}}));</script>
</body></html>'''
open(os.path.join(OUT, 'preview.html'), 'w', encoding='utf-8').write(preview)
print('Wrote wordpress/preview.html')
