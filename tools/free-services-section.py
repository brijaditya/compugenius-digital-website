#!/usr/bin/env python3
"""Puts the "Free services" section on every page. Safe to run again: it replaces the old copy.
Run from the top folder of the website:  python3 tools/free-services-section.py
To change the words, edit ITEMS or the text below, run it again, and push."""
import glob, re

ITEMS = [
    (204, "Free Instagram and Facebook check", "We look at your profile, bio and last 10 posts, and tell you what to post more of and what to stop."),
    (201, "Free website check", "We open your website on a phone and a computer and send you a short list of what to fix first."),
    (202, "Free Google Business Profile check", "We review your profile and tell you what is missing to show up on Google Maps."),
    (203, "Free Google search check", "We check where your business shows on Google today and what holds it back."),
    (205, "Free YouTube channel check", "We review your channel page, titles and thumbnails and suggest your next steps."),
    (206, "Free ads account check", "We look at your Google or Facebook ads and show where money is being wasted."),
]
SKIP = {"services.html", "book.html", "pay.html", "payment-success.html", "payment-failed.html",
        "payment-cancelled.html", "google981af9574c492345.html"}

cards = "".join(
    f'<div class="fr"><span class="frb">Free</span><h3>{n}</h3><p>{d}</p>'
    f'<button class="add" type="button" data-id="{i}" aria-pressed="false">+ Add to my list</button></div>'
    for i, n, d in ITEMS)
SECTION = (
    '<!--free-services--><section class="band soft fsv" id="free-services" aria-labelledby="fsv-h"><div class="wrap">'
    '<div class="center"><span class="fsvb">100% free</span><h2 id="fsv-h">Free services for your business</h2>'
    '<p class="lede">Choose any of these 6 free checks. We look at your page, website or account and tell you, in plain words, '
    'what to fix first. No payment and no card needed.</p></div>'
    f'<div class="frs">{cards}</div>'
    '<ol class="fsvh"><li><b>1</b><span>Pick one or more free checks</span></li><li><b>2</b><span>Book a free call</span></li>'
    '<li><b>3</b><span>We show you what we found</span></li></ol>'
    '<p class="cta fsvc"><a class="btn" href="book.html">Book my free check</a>'
    '<a class="btn ghost" href="services.html#free">See what each check covers</a></p>'
    '</div></section><!--/free-services-->\n')
CLOSER = '<section class="band"><div class="wrap"><div class="closer">'
FOOT_OLD = '<li><a href="pricing.html">Pricing</a></li>'
FOOT_NEW = '<li><a href="services.html#free">Free checks</a></li>' + FOOT_OLD

for f in sorted(glob.glob("*.html")):
    s = open(f, encoding="utf-8").read()
    s = re.sub(r"<!--free-services-->.*?<!--/free-services-->\n?", "", s, flags=re.S)
    if 'services.html#free">Free checks</a>' not in s and FOOT_OLD in s:
        i = s.rfind(FOOT_OLD)                       # the footer copy is the last one on the page
        s = s[:i] + FOOT_NEW + s[i + len(FOOT_OLD):]
    if f not in SKIP:
        if f == "index.html":
            s = s.replace("</div></header>\n", "</div></header>\n" + SECTION, 1)
        elif CLOSER in s:
            s = s.replace(CLOSER, SECTION + CLOSER, 1)
        else:
            s = s.replace("</main>", SECTION + "</main>", 1)
        assert "<!--free-services-->" in s, f
    open(f, "w", encoding="utf-8").write(s)
    print(f, "section" if f not in SKIP else "footer link only")
