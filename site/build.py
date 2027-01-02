#!/usr/bin/env python3
"""Builds the Grassfield website into dist/: five pages in French (dist/fr) and English (dist/en), ready for a static host.

The symbols, icons, portrait and privacy text come from a checkout of grassfieldhq/grassfield: the GRASSFIELD variable, or the
folder "grassfield" beside this repository. With --preview, one page that holds every view is written to preview/ too."""
import argparse, html, json, os, re, shutil, sys
from pathlib import Path
import markdown
S = Path(__file__).resolve().parent
R = Path(os.environ.get("GRASSFIELD", S.parent.parent / "grassfield"))
D = S / "dist"
GH = "https://github.com/grassfieldhq/grassfield"
SITE = "https://grassfield.site"
# As served by packages.grassfield.site on 2027-01-02: the script of 1.0.0-rc13. The one of rc16 to rc25 (5d199ec7…) is not on the host yet.
SUM = "eda7ef2123b3b6fa27b832c3b1471d655c4c5de6477953d7044b745fc4095131"
KEY = "E4921A382C349308BAA50D2F44C31B5D862EBEFA"
RUN = "curl -fsSL https://packages.grassfield.site/install/grassfield-install.sh | bash"
SLUG = {"home": ("accueil", "home"), "discover": ("decouvrir", "discover"), "install": ("installer", "install"), "privacy": ("confidentialite", "privacy"), "about": ("a-propos", "about")}

def svg(name, cls="ic"):
    s = (R / f"branding/icons/symbolic/{name}.svg").read_text()
    return re.sub(r'#000(000)?', 'currentColor', re.sub(r"<!--.*?-->|<\?xml.*?\?>", "", s, flags=re.S)).replace("<svg", f'<svg class="{cls}" aria-hidden="true"', 1)
def logo(name):
    s = (R / f"branding/brandkit-proposal/assets/{name}.svg").read_text()
    return re.sub(r' fill="#[0-9A-Fa-f]{6}"', "", s).replace("<svg", '<svg role="img" aria-label="Grassfield"', 1)
LOCK, SYM = logo("lockup-horizontal-black"), logo("symbol-black").replace('role="img" aria-label="Grassfield"', 'aria-hidden="true"')
def crop(s):  # the lockup has a margin around it: keep the drawing only
    return re.sub(r'viewBox="[^"]+"', 'viewBox="62 120 1392 310"', s, count=1)
LOCK = crop(LOCK)
_art = (S / "assets/art-day.svg").read_text()
HILL = '<svg class="hills" viewBox="0 505 1600 495" preserveAspectRatio="none" aria-hidden="true">' + "".join(f'<path style="fill:var(--h{i+1})" d="{d}"/>' for i, d in enumerate(re.findall(r'<path fill="[^"]+" d="([^"]+)"', _art))) + "</svg>"

class Site:
    def __init__(self, fr, one):
        self.fr, self.one, self.base = fr, one, "" if one else "../"
    def t(self, fr, en):
        if not self.fr: return en
        return re.sub(r" ([:;?!»%])", "\u00a0\\1", fr).replace("« ", "«\u00a0")
    def u(self, page, fr=None):
        fr = self.fr if fr is None else fr
        s = SLUG[page][0 if fr else 1]
        if self.one: return "#" + s
        here = "" if fr == self.fr else ("../fr/" if fr else "../en/")
        return here + ("" if page == "home" else s) or "./"  # without .html, which Cloudflare would redirect
    def img(self, n, alt, w=2160, h=1350, lazy=True):
        return f'<img src="{self.base}img/{n}-{"fr" if self.fr else "en"}.webp" width="{w}" height="{h}" alt="{html.escape(alt)}"{" loading=lazy" if lazy else ""}>'
    def scr(self, n, alt, lazy=True):
        return f'<div class="scr">{self.img(n, alt, lazy=lazy)}</div>'
    def laptop(self, n, alt):  # seen from the side, its keyboard in front
        return f'<div class="lap"><div>{self.scr(n, alt)}<div class="deck"><i></i></div></div></div>'
    def book(self, n, alt):  # seen from the front
        return f'<div class="book">{self.scr(n, alt)}</div>'
    def two_tone(self, a, b):
        return f"<span>{a}</span>{b}"
    def cmd(self, text, multi=False):
        t = self.t
        return f'<div class="cmd{" multi" if multi else ""}"><code tabindex="0">{html.escape(text)}</code><button type="button" data-done="{t("Copié","Copied")}" data-hand="Ctrl+C">{t("Copier","Copy")}</button></div>'

    # ---- the parts of every page
    def nav(self, page):
        t, u = self.t, self.u
        items = [("discover", t("Découvrir", "Discover")), ("privacy", t("Confidentialité", "Privacy")), ("about", t("À propos", "About"))]
        a = "".join(f'<a href="{u(p)}"{" aria-current=page" if p == page else ""}>{n}</a>' for p, n in items)
        other = f'<a class="lang" lang="{t("en","fr")}" href="{u(page, not self.fr)}">{t("English","Français")}</a>'
        return f'''<nav class="nav" aria-label="{t("Principale","Main")}"><a class="logo" href="{u("home")}" aria-label="{t("Grassfield, accueil","Grassfield, home")}">{LOCK}</a><div class="links">{a}</div>{other}<a class="btn" href="{u("install")}">{t("Installer","Install")}</a>
<details><summary aria-label="Menu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6.5h14M3 13.5h14"/></svg></summary><div>{a}{other}</div></details></nav>'''
    def foot(self):
        t, u = self.t, self.u
        L = lambda h, xs: f'<div><h2>{h}</h2><ul>' + "".join(f'<li><a href="{a}">{n}</a></li>' for n, a in xs) + "</ul></div>"
        return f'''<footer class="foot"><div class="w"><div class="cols"><div>{LOCK}<p style="margin-top:18px;max-width:34ch">{t("Un bureau calme et complet pour Omarchy, en français et en anglais.","A calm, complete desktop for Omarchy, in English and French.")}</p></div>
{L("Grassfield", [(t("Découvrir","Discover"), u("discover")), (t("Installer","Install"), u("install")), (t("Confidentialité","Privacy"), u("privacy")), (t("À propos","About"), u("about"))])}
{L(t("Aide","Help"), [(t("Poser une question","Ask a question"), GH + "/discussions"), (t("Signaler un problème","Report a problem"), GH + "/issues/new/choose"), (t("Problème de sécurité","Security problem"), GH + "/blob/main/SECURITY.md")])}
{L(t("Le projet","The project"), [(t("Code source","Source code"), GH), (t("Participer","Take part"), GH + "/blob/main/CONTRIBUTING.md"), (t("Nom et logo","Name and logo"), GH + "/blob/main/TRADEMARKS.md")])}</div>
<div class="leg"><p>{t("Publié par Chapdel KAMGA. Écrire : contact@grassfield.site. Sécurité : security@grassfield.site.","Published by Chapdel KAMGA. Write to contact@grassfield.site. Security: security@grassfield.site.")}</p>
<p>{t("Les vues du bureau sur ce site sont des illustrations, faites avec les couleurs, la police, les icônes et les fonds d’écran de Grassfield. La photo « Brume dorée » est de Matt Palmer (Unsplash, CC0).","The views of the desktop on this site are illustrations, made with Grassfield’s own colours, typeface, icons and wallpapers. The photograph “Golden Mist” is by Matt Palmer (Unsplash, CC0).")}</p>
<p>{t("Omarchy, Arch Linux, Hyprland, KDE Connect, iPhone, Android, WhatsApp, Claude, Codex, Ollama et les autres noms cités appartiennent à leurs propriétaires. Grassfield est un projet indépendant, affilié à aucun d’eux.","Omarchy, Arch Linux, Hyprland, KDE Connect, iPhone, Android, WhatsApp, Claude, Codex, Ollama and the other names used here belong to their owners. Grassfield is an independent project, affiliated with none of them.")}</p></div></div></footer>'''
    def end(self):
        t, u = self.t, self.u
        return f'''<section class="w sec" style="padding-bottom:0"><div class="end"><h2>{t("Prêt à essayer ?","Ready to try it?")}</h2><p class="lead">{t("Dans un terminal d’Omarchy, une ligne suffit. Le script montre ce qu’il va changer et demande avant de faire quoi que ce soit.","In a terminal of Omarchy, one line is enough. The script shows what it will change and asks before it does anything.")}</p>{self.cmd(RUN)}
<p class="small">{t("Pas encore sûr ? Vous pourrez revenir à Omarchy à la connexion suivante.","Not sure yet? You can go back to Omarchy at the next login.")}</p><div class="acts" style="justify-content:center;margin-top:22px"><a class="btn" style="background:#fff;color:#173C2B" href="{u("install")}">{t("Lire avant d’installer","Read before you install")}</a></div>{HILL}</div></section>'''

    # ---- home
    def home(self):
        t, u, b = self.t, self.u, self.base
        words = t("Plus calme.|Bien rangé.|En français.", "Calmer.|Tidier.|Yours.")
        facts = [(t("Gratuit","Free"), t("Rien à payer, rien à vendre.","Nothing to pay, nothing to sell.")), (t("Code ouvert","Open source"), t("Sous licence MIT, à lire et à modifier.","Under the MIT licence, to read and to change.")), (t("Sans compte","No account"), t("Ni publicité, ni statistiques d’usage.","No advertising, no usage statistics.")), (t("En deux langues","Two languages"), t("Français et anglais, de bout en bout.","English and French, from end to end."))]
        apps = [("Files",t("Fichiers","Files")),("Memos",t("Mémos","Memos")),("Preview",t("Visionneuse","Viewer")),("Screenshot","Capture"),("Store","Store"),("Settings",t("Réglages","Settings")),("Passwords",t("Mots de passe","Passwords")),("Activity",t("Activité","Activity")),("Terminal","Terminal"),("Connect","Connect"),("Messages","Messages"),("Phone",t("Téléphone","Phone"))]
        row = lambda xs: "<ul>" + "".join(f'<li><img src="{b}img/app-{a}.svg" width="112" height="112" alt="" loading="lazy"><span>{n}</span></li>' for a, n in xs) + "</ul>"
        dock = "".join(f'<i class="{"o" if a in on else ""}"{f" style=--n:{on[a]}" if a in on else ""}><img src="{b}img/app-{a}.svg" alt=""></i>' for on in [{"Files": "50%", "Memos": "25%", "Terminal": "25%"}] for a in ["Apps","Files","Messages","Memos","Phone","Preview","Screenshot","Terminal","Store","Settings"])
        seg = lambda k, leg, xs, on: f'<fieldset><legend>{leg}</legend><div class="seg">' + "".join(f'<button type="button" data-{k}="{v}" aria-pressed="{"true" if v == on else "false"}">{n}</button>' for v, n in xs) + "</div></fieldset>"
        bars = "".join(f'<div><dt>{n}<b>{ms}&nbsp;ms</b></dt><dd><i style="width:{ms/3:.0f}%"></i></dd></div>' for n, ms in [(t("Ouvrir la Recherche","Open Search"), 74), (t("Ouvrir toutes les apps","Open all the apps"), 223)])
        jose = "".join(f'<img src="{b}img/jose/{l}.svg" alt=""{c}>' for l, c in [("bare",' class="ltonly"'),("bare-dark",' class="dkonly"')] + [(x,"") for x in ["hoop-left","hoop-right","whites","irises","head","lashes","brows","smile","scarf-pink","knot-pink"]])
        ar = svg("arrow-right")
        cards = [("day", f'<div class="mi"><header><img src="{b}img/app-Messages.svg" alt=""><div><b>Awa</b><small>{t("sur Pixel 9","on Pixel 9")}</small></div></header><p>{t("On se retrouve à midi devant la gare ?","Shall we meet at noon by the station?")}</p><div class="f">{t("J’arrive !","On my way!")}<i>{ar}</i></div></div>', t("Répondez sur place","Answer where it is"), t("Les notifications du téléphone arrivent à l’écran. Quand l’app le permet, la réponse s’écrit dans la bulle.","The phone’s notifications come to the screen. When its app allows it, you write the answer in the notification.")),
         ("evening", f'<div class="mi"><header><img src="{b}img/app-Phone.svg" alt=""><div><b>Maman Ewa</b><small>{t("Appel sur votre téléphone","Call on your phone")}</small></div></header><div class="b2"><i>{t("Refuser","Decline")}</i><i>{t("Répondre","Answer")}</i></div></div>', t("Prenez l’appel","Take the call"), t("Un téléphone jumelé en Bluetooth sonne aussi ici. Vous pouvez répondre, ou appeler un contact depuis la Recherche.","A phone paired in Bluetooth rings here too. You can answer, or call a contact from Search.")),
         ("dawn", f'<div class="mi"><header><img src="{b}img/app-Files.svg" alt=""><div><b>{t("Été à Foumban","Summer in Foumban")}</b><small>{t("vers Pixel 9 · 64 %","to Pixel 9 · 64%")}</small></div></header><div class="ln"><i></i></div></div>', t("Envoyez des fichiers","Send files"), t("D’un appareil à l’autre, sur votre réseau. Ce que vous recevez va dans Téléchargements, sans rien remplacer.","From one device to the other, over your network. What you receive goes to Downloads and replaces nothing.")),
         ("meadow", f'<div class="mi"><header><img src="{b}img/app-Connect.svg" alt=""><div><b>{t("Continuer sur « Pixel 9 »","Continue on “Pixel 9”")}</b><small>{t("La page que vous lisez","The page you are reading")}</small></div></header></div>', t("Continuez votre lecture","Keep reading"), t("La page ouverte ici s’ouvre sur le téléphone, et l’inverse. Une page à la fois, quand vous le demandez.","The page open here opens on the phone, and the other way round. One page at a time, when you ask.")),
         ("night", f'<div class="mi"><header><img src="{b}img/app-Messages.svg" alt=""><div><b>Messages</b><small>iPhone</small></div></header><p class="bub">{t("Tu as pris du safou ?","Did you get the plums?")}</p><p class="bub me">{t("Oui, et du gingembre.","Yes, and ginger.")}</p></div>', t("Lisez vos messages","Read your messages"), t("Les SMS d’un Android, et les messages d’un iPhone sans app à installer dessus, avec les noms de vos contacts.","The SMS of an Android phone, and the messages of an iPhone with no app to install on it, with your contacts’ names."))]
        return f'''<header class="hero"><div class="w"><a class="pill" href="{u("about")}"><b>{t("Bêta","Beta")}</b>{t("La version 1.0 n’est pas encore sortie","Version 1.0 is not out yet")}</a>
<h1 aria-label="{t("Votre bureau. Plus calme.","Your desktop. Calmer.")}"><span aria-hidden="true">{t("Votre bureau.","Your desktop.")}</span><b aria-hidden="true" data-words="{words}">{words.split("|")[0]}</b></h1>
<p class="lead">{t("Grassfield est un bureau complet pour Omarchy : une barre des menus, un Dock, une recherche et ses propres apps. Omarchy reste installé, et vous pouvez y revenir quand vous voulez.","Grassfield is a complete desktop for Omarchy: a menu bar, a Dock, a search and its own apps. Omarchy stays installed, and you can go back whenever you like.")}</p>
<div class="acts" style="justify-content:center"><a class="btn" href="{u("install")}">{t("Installer Grassfield","Install Grassfield")}</a><a class="btn alt" href="{u("discover")}">{t("Découvrir","Discover")}</a></div></div>
<div class="stage">{self.scr("search", t("La Recherche ouverte le soir, au-dessus du Terminal","Search open in the evening, over the Terminal"), False)}{self.scr("files", t("Le bureau de Grassfield le jour : Fichiers, deux mémos et le Dock","The Grassfield desktop by day: Files, two memos and the Dock"), False)}{self.scr("jose", t("Le panneau de José, avec un minuteur","José’s panel, with a timer"), False)}</div>{HILL}</header>
<section class="facts" aria-label="{t("En bref","In short")}"><ul class="w">{"".join(f"<li><b>{a}</b>{c}</li>" for a, c in facts)}</ul></section>

<section class="sec"><div class="w mid"><h2><span>{t("Un bureau que vous savez","A desktop you already")}</span>{t("déjà utiliser.","know how to use.")}</h2><p class="lead">{t("Les menus sont en haut, le Dock en bas, et les fenêtres se placent où vous voulez. Le reste prend votre forme : essayez ici.","The menus are at the top, the Dock at the bottom, and windows go where you want. The rest takes your shape: try it here.")}</p>
<div class="live"><div class="scr"><div class="desk day" role="img" aria-label="{t("Aperçu du bureau selon vos choix","Preview of the desktop with your choices")}"><img class="bg b0" src="{b}img/art-dawn.svg" alt=""><img class="bg b1" src="{b}img/art-day.svg" alt=""><img class="bg b2" src="{b}img/art-evening.svg" alt=""><img class="bg b3" src="{b}img/art-night.svg" alt="">
<div class="mb"><span><b>{t("Fichiers","Files")}</b>{"".join(f"<span>{x}</span>" for x in t("Fichier,Édition,Présentation,Aller,Fenêtre,Aide","File,Edit,View,Go,Window,Help").split(","))}</span><span>{t("Travail","Work")}<span>{t("jeu. 14 janv. 10:24","Thu 14 Jan 10:24")}</span></span></div>
{self.img("window","",1470,960).replace("<img",'<img class="wn wl"')}{self.img("windowdark","",1470,960).replace("<img",'<img class="wn wd"')}<div class="dk horizon">{dock}</div></div></div>
<div class="ctl">{seg("when", t("Le moment","The time"), [("dawn",t("Aube","Dawn")),("day",t("Jour","Day")),("evening",t("Soir","Evening")),("night",t("Nuit","Night"))], "day")}{seg("dock", t("Le Dock","The Dock"), [("horizon",t("Ligne d’horizon","Horizon line")),("shelf",t("Étagère en Brume","Mist shelf")),("open",t("Plein air","Open air"))], "horizon")}</div></div></div></section>

<section class="w duo speed"><div><h2><span>{t("Un clic,","One click,")}</span>{t("c’est ouvert.","it’s open.")}</h2><p class="lead">{t("Tapez quelques lettres : apps, réglages, fichiers et calculs viennent au même endroit. Même sur batterie.","Type a few letters: apps, settings, files and sums come to the same place. On battery too.")}</p><dl class="ms">{bars}</dl>
<p class="note">{t("La plus lente de dix ouvertures de suite, sur un portable Intel sur batterie, en économie d’énergie (version rc18, 29 décembre 2026). La barre entière vaut 300 ms, la limite que Grassfield se donne. Après une pause, la première ouverture des apps est plus lente : environ 300 ms, parfois plus.","The slowest of ten openings in a row, on an Intel laptop on battery in low power mode (version rc18, 29 December 2026). The whole bar is 300 ms, the limit Grassfield sets itself. After a pause, the first opening of the apps is slower: about 300 ms, sometimes more.")}</p></div>{self.laptop("search", t("La Recherche montre une image, un réglage et un document pour le mot « brume »","Search shows a picture, a setting and a document for the word “mist”"))}</section>

<section class="w cards"><div class="card c1"><h2>{t("Pour tous les yeux.","For all eyes.")}</h2>{t("Agrandissez le texte, <strong>renforcez le contraste</strong>, réduisez les mouvements ou la transparence. Travaillez <strong>au clavier</strong> si vous préférez. Un lecteur d’écran s’installe depuis les Réglages, puis s’allume avec Super+F5.","Make the text larger, <strong>raise the contrast</strong>, reduce motion or transparency. Work <strong>from the keyboard</strong> if you prefer. A screen reader installs from Settings, then turns on with Super+F5.")}</div>
<div class="card c2"><h2>{t("Ouvert.","Open.")}</h2>{t("Le code de Grassfield est <strong>public, sous licence MIT</strong>. Chacun peut le lire, le vérifier, le traduire, le corriger.","Grassfield’s code is <strong>public, under the MIT licence</strong>. Anyone can read it, check it, translate it, repair it.")}<br><a class="more" href="{GH}">{t("Voir le code","See the code")}</a></div>
<div class="card c3">{svg("lock-fill")}<div><h2>{t("Vos affaires restent chez vous.","Your things stay with you.")}</h2>{t("Grassfield n’a <strong>ni compte, ni publicité, ni statistiques d’usage</strong>. Ce qu’il envoie, à qui, et ce qu’il garde est écrit en entier, et se vérifie dans son code.","Grassfield has <strong>no account, no advertising and no usage statistics</strong>. What it sends, to whom, and what it keeps is written in full, and can be checked in its code.")}<br><a class="more" href="{u("privacy")}">{t("Lire la page Confidentialité","Read the Privacy page")}</a></div></div></section>

<section class="w sec duo"><div class="face"><i role="img" aria-label="{t("Portrait de José : une femme au foulard rose et aux créoles dorées","Portrait of José: a woman with a pink headscarf and gold hoops")}">{jose}</i></div><div><h2><span>{t("Demandez,","Ask,")}</span>{t("José s’en charge.","José sees to it.")}</h2><p class="lead">{t("José est l’IA de Grassfield. Un minuteur, un rappel, un calcul, la météo : elle le fait aussitôt, sans modèle d’IA, et un bouton l’annule.","José is Grassfield’s AI. A timer, a reminder, a sum, the weather: she does it at once, without an AI model, and one button undoes it.")}</p>
<ul class="says">{"".join(f"<li>{x}</li>" for x in t("« rappelle-moi demain à 9 h d’appeler Awa »|« 15 % de 48 000 »|« qu’est-ce que j’ai manqué ? »","“remind me tomorrow at 9 to call Awa”|“15% of 48,000”|“what did I miss?”").split("|"))}</ul>
<p class="lead" style="font-size:18px">{t("Pour le reste, elle utilise le modèle que vous avez déjà : sur votre ordinateur avec Ollama, ou Claude et Codex si vous les choisissez vous-même. Ce que vous écrivez ne part vers aucun service d’IA avant ce choix. La météo, elle, vient de wttr.in quand vous la demandez.","For the rest, she uses the model you already have: on your computer with Ollama, or Claude and Codex if you choose them yourself. What you write goes to no AI service before that choice. The weather comes from wttr.in, when you ask for it.")}</p></div></section>

<section class="grass"><img class="ltonly" src="{b}img/art-meadow.svg" alt=""><img class="dkonly" src="{b}img/art-meadow-dark.svg" alt=""><div class="slip">{SYM}<h2>{t("Omarchy reste là.","Omarchy stays.")}</h2><p>{t("Grassfield s’installe à côté, pas par-dessus. Vous choisissez lequel des deux démarre, et vous pouvez revenir en arrière ou tout retirer quand vous voulez. Vos fichiers ne bougent pas.","Grassfield installs beside it, not over it. You choose which of the two starts, and you can go back or remove everything whenever you like. Your files do not move.")}</p><a class="more" href="{u("install")}">{t("Comment ça se passe","How it works")}</a></div></section>

<section class="w sec"><div class="mid"><h2><span>{t("Ouvrez l’ordinateur,","Open the computer,")}</span>{t("l’essentiel est là.","the essentials are there.")}</h2><p class="lead">{t("Des apps faites ensemble, avec les mêmes gestes et les mêmes mots. Le navigateur Sanaga et Grassfield Notes viennent avec. Messages et Téléphone arrivent quand vous allumez Connect.","Apps made together, with the same gestures and the same words. The browser Sanaga and Grassfield Notes come with them. Messages and Phone arrive when you turn Connect on.")}</p></div><div class="rows">{row(apps[:6])}{row(apps[6:])}</div></section>

<section class="phone" style="padding-top:clamp(40px,5vw,70px)"><div class="w mid"><h2><span>{t("Votre téléphone","Your phone")}</span>{t("et votre ordinateur, ensemble.","and your computer, together.")}</h2><p class="lead">{t("Connect relie les deux, sans compte et sans nuage. Il est éteint tant que vous ne l’allumez pas. Un téléphone Android a besoin de l’app gratuite KDE Connect ; les appels, et les messages d’un iPhone, passent par Bluetooth, sans app.","Connect links the two, with no account and no cloud. It is off until you turn it on. An Android phone needs the free KDE Connect app; calls, and an iPhone’s messages, go over Bluetooth, with no app.")}</p></div>
<ul class="slide" tabindex="0" aria-label="{t("Ce que fait Connect","What Connect does")}">{"".join(f'<li><div class="pic" style="background-image:url({b}img/art-{a}.svg)" aria-hidden="true">{m}</div><h3>{h}</h3><p>{p}</p></li>' for a, m, h, p in cards)}</ul>
<div class="arr"><button type="button" aria-label="{t("Précédent","Previous")}">{svg("arrow-left")}</button><button type="button" aria-label="{t("Suivant","Next")}">{ar}</button></div><p class="w note mid">{t("Essayé avec un téléphone Android. Les messages d’un iPhone restent à confirmer :","Tried with an Android phone. An iPhone’s messages are still to be confirmed:")} <a href="{GH}/discussions">{t("dites-nous comment ils marchent avec le vôtre","tell us how they work with yours")}</a>.</p></section>

<section class="w sec cards" style="padding-bottom:0"><div class="card c4"><h2>{t("Un coup d’œil.","A glance.")}</h2>{t("Dans Fichiers, choisissez une image, un PDF, un film ou un texte et <strong>appuyez sur Espace</strong>. Il s’affiche aussitôt, sans ouvrir d’app.","In Files, pick a picture, a PDF, a film or a text and <strong>press Space</strong>. It shows at once, without opening an app.")}</div>
<div class="card c5"><h2>{t("Vos apps aussi.","Your apps too.")}</h2>{t("Celles que vous avez déjà <strong>s’ouvrent ici comme avant</strong>. Le Store en cherche d’autres dans Arch et, <strong>si vous les activez</strong>, dans l’AUR et Flathub.","The ones you already have <strong>open here as before</strong>. The Store looks for others in Arch and, <strong>if you turn them on</strong>, in the AUR and Flathub.")}</div></section>

<section class="w sec"><div class="mid"><h2><span>{t("Beaucoup de fenêtres ?","Lots of windows?")}</span>{t("Chacune a sa place.","Each has its place.")}</h2><p class="lead">{t("Rangez-les par moitiés ou par quarts, donnez un nom à vos bureaux, et gardez les réglages du moment à portée de main.","Put them in halves or quarters, give your desktops a name, and keep the settings of the moment within reach.")}</p><a class="more" href="{u("discover")}">{t("Tout découvrir","Discover it all")}</a></div>
<div class="trio">{self.book("tiles", t("Deux fenêtres côte à côte et le menu de disposition","Two windows side by side and the layout menu"))}{self.book("overview", t("La Vue d’ensemble avec trois bureaux nommés","The Overview with three named desktops"))}{self.book("quick", t("Le panneau des réglages rapides et deux notifications","The quick settings panel and two notifications"))}</div></section>
{self.end()}
<section class="w sec ask"><h2 class="mid">{self.two_tone(t("Des questions ?","Questions?"), t("Voici les réponses.","Here are the answers."))}</h2><div>{"".join(f"<div><h3>{q}</h3><p>{a}</p></div>" for q, a in self.questions())}</div></section>'''

    def questions(self):
        t, u = self.t, self.u
        link = lambda page, text: f'<a href="{u(page)}">{text}</a>'
        return [
            (t("Combien coûte Grassfield ?","How much does Grassfield cost?"), t("Rien. Il n’y a ni version payante, ni abonnement, ni publicité.","Nothing. There is no paid version, no subscription and no advertising.")),
            (t("Puis-je l’essayer sans perdre Omarchy ?","Can I try it without losing Omarchy?"), t("Oui. Les deux restent installés, et vous choisissez lequel démarre à la prochaine connexion. Vous pouvez aussi tout retirer : vos fichiers restent.","Yes. Both stay installed, and you choose which one starts at the next login. You can also remove it all: your files stay.")),
            (t("Mon ordinateur convient-il ?","Will my computer do?"), t("Il lui faut Omarchy 4.6 ou plus récent, sur un PC 64 bits Intel ou AMD, et environ 4 Go libres. Le script vérifie tout avant de commencer.","It needs Omarchy 4.6 or newer, on a 64-bit Intel or AMD PC, and about 4 GB free. The script checks everything before it starts.")),
            (t("Et si je n’ai pas Omarchy ?","What if I do not have Omarchy?"), t("Il faut l’installer d’abord. Il n’y a pas de version de Grassfield pour une autre distribution.","Install it first. There is no version of Grassfield for another distribution.")),
            (t("Mes apps vont-elles marcher ?","Will my apps work?"), t("Oui, celles qui sont installées apparaissent dans Apps et s’ouvrent comme avant. Le Store en installe d’autres.","Yes, the ones you have installed appear in Apps and open as before. The Store installs others.")),
            (t("Comment arrivent les mises à jour ?","How do updates come?"), t("Dans Réglages › Général › Mises à jour. Vous voyez ce qui change, puis vous décidez.","In Settings › General › Updates. You see what changes, then you decide.")),
            (t("José envoie-t-elle ce que j’écris ?","Does José send what I write?"), t("Pas sans votre accord. Tant que vous n’avez pas choisi un service d’IA, ce que vous écrivez ne part vers aucun d’eux. ","Not without your say. Until you choose an AI service, what you write goes to none of them. ") + link("privacy", t("Tout est écrit ici","It is all written here")) + "."),
            (t("Est-ce prêt pour tous les jours ?","Is it ready for every day?"), t("C’est encore une bêta, essayée sur peu d’ordinateurs. Gardez une sauvegarde de vos fichiers, et ","It is still a beta, tried on few computers. Keep a backup of your files, and ") + f'<a href="{GH}/issues/new/choose">{t("dites-nous ce qui coince","tell us what gets in the way")}</a>.'),
        ]

    # ---- discover
    def discover(self):
        t, u = self.t, self.u
        def duo(i, h, p, ticks, img, alt):
            return f'<section class="duo{" flip" if i % 2 else ""}"><div><h2>{h}</h2><p class="lead">{p}</p><ul class="ticks">{"".join(f"<li>{svg("checkmark")}<span>{x}</span></li>" for x in ticks)}</ul></div>{self.scr(img, alt)}</section>'
        rows = [(self.two_tone(t("Des fenêtres","Windows"), t("bien placées.","in their place.")), t("Elles flottent d’abord. Quand vous voulez de l’ordre, posez le pointeur sur le petit carré de la fenêtre et choisissez sa place.","They float first. When you want order, rest the pointer on the small square of the window and choose its place."),
             [t("Moitiés, quarts, ou vos propres dispositions, jusqu’à huit zones","Halves, quarters, or layouts of your own, up to eight zones"), t("Deux fenêtres côte à côte partagent leur bord","Two windows side by side share their edge"), t("Au clavier : <kbd>Super</kbd> <kbd>Ctrl</kbd> et les flèches","From the keyboard: <kbd>Super</kbd> <kbd>Ctrl</kbd> and the arrows")], "tiles", t("Le menu de disposition d’une fenêtre","The layout menu of a window")),
            (self.two_tone(t("Des bureaux","Desktops"), t("qui portent un nom.","with a name.")), t("Travail, Études, Musique : la Vue d’ensemble montre tous vos bureaux et toutes les fenêtres de celui où vous êtes.","Work, Studies, Music: the Overview shows all your desktops, and every window of the one you are in."),
             [t("Le nom du bureau reste écrit dans la barre des menus","The name of the desktop stays in the menu bar"), t("Un bureau se renomme sur place","A desktop is renamed in place"), t("Pour l’ouvrir : <kbd>Ctrl</kbd> <kbd>Haut</kbd>","To open it: <kbd>Ctrl</kbd> <kbd>Up</kbd>")], "overview", t("La Vue d’ensemble avec trois bureaux nommés","The Overview with three named desktops")),
            (self.two_tone(t("Un seul endroit","One place"), t("pour tout chercher.","to search it all.")), t("Vos apps, vos réglages, vos fichiers, les menus de l’app ouverte, un calcul : tout se tape au même endroit.","Your apps, your settings, your files, the menus of the open app, a sum: everything is typed in one place."),
             [t("Les fichiers arrivent pendant que vous tapez","Files come while you type"), t("Chaque outil de Grassfield y est aussi une commande","Every tool of Grassfield is a command there too"), t("Pour l’ouvrir : <kbd>Super</kbd> <kbd>Espace</kbd>","To open it: <kbd>Super</kbd> <kbd>Space</kbd>")], "search", t("La Recherche","Search")),
            (self.two_tone(t("Les réglages","Settings"), t("du moment.","for right now.")), t("Wi-Fi, son, luminosité et téléphone sont dans un seul panneau. Le Fil, lui, garde les notifications que vous n’avez pas vues.","Wi-Fi, sound, brightness and phone are in one panel. The Feed keeps the notifications you have not seen."),
             [t("Calme fait taire tout, sauf les alertes critiques et les apps que vous laissez passer","Calm silences everything but critical alerts and the apps you let through"), t("Rester éveillé garde l’ordinateur allumé le temps qu’il faut","Stay Awake keeps the computer on for as long as you need"), t("Un profil change plusieurs choses d’un coup, puis les remet","A profile changes several things at once, then puts them back")], "quick", t("Les Réglages rapides et deux notifications","Quick Settings and two notifications")),
            (self.two_tone(t("José,","José,"), t("dans la barre des menus.","in the menu bar.")), t("Écrivez ce que vous voulez. Avec un modèle d’IA, elle explique ou corrige aussi le texte que vous sélectionnez, juste à côté.","Write what you want. With an AI model, she also explains or corrects the text you select, right beside it."),
             [t("Elle n’éteint pas, ne supprime pas, ne ferme aucune fenêtre","She never shuts down, deletes or closes a window"), t("Un message ne part que si vous appuyez sur Envoyer","A message only leaves when you press Send"), t("Pour l’ouvrir : <kbd>Super</kbd> <kbd>Maj</kbd> <kbd>Espace</kbd>","To open her panel: <kbd>Super</kbd> <kbd>Shift</kbd> <kbd>Space</kbd>")], "jose", t("José a lancé un minuteur de vingt minutes","José has started a timer of twenty minutes"))]
        more = [("eye", t("Regard","Glance"), t("Dans Fichiers, appuyez sur Espace : une image, un PDF ou une vidéo se montre sans ouvrir d’app.","In Files, press Space: a picture, a PDF or a video shows itself without opening an app.")),
            ("capture-selection", "Capture", t("Photographiez ou filmez l’écran, prenez le texte d’une image, relevez une couleur, mesurez une distance.","Take a picture or a film of the screen, lift the text out of a picture, pick a colour, measure a distance.")),
            ("key", t("Mots de passe","Passwords"), t("Ceux du navigateur Sanaga et de vos emplacements réseau, avec les codes à usage unique.","Those of the Sanaga browser and of your network places, with one-time codes.")),
            ("calendar", "Agenda", t("Google, iCloud, Nextcloud ou Outlook : Grassfield lit vos événements et n’y écrit rien.","Google, iCloud, Nextcloud or Outlook: Grassfield reads your events and writes nothing to them.")),
            ("document", t("Mémos","Memos"), t("De petites notes de couleur, posées sur le bureau.","Small coloured notes, kept on the desktop.")),
            ("code", "grassland", t("Une seule commande pour chercher, installer et mettre à jour, dans toutes les sources que vous avez activées.","One command to search, install and update, in every source you have turned on."))]
        keys = [(t("Chercher","Search"), t("Super,Espace","Super,Space")), (t("Voir toutes les apps","See all the apps"), "Super"), (t("Vue d’ensemble","Overview"), t("Ctrl,Haut","Ctrl,Up")), (t("Changer d’app","Switch app"), "Super,Tab"), (t("Placer une fenêtre à gauche","Put a window on the left"), t("Super,Ctrl,Gauche","Super,Ctrl,Left")), (t("Bureau suivant","Next desktop"), t("Super,Alt,Droite","Super,Alt,Right")), (t("Réduire la fenêtre","Minimize the window"), "Super,M"), (t("Fermer la fenêtre","Close the window"), "Super,W"), (t("Parler à José","Talk to José"), t("Super,Maj,Espace","Super,Shift,Space")), (t("Capturer l’écran","Capture the screen"), t("Super,Maj,5","Super,Shift,5")), (t("Verrouiller","Lock"), "Super,Ctrl,Q"), (t("Tous les raccourcis","All the shortcuts"), "Super,F1")]
        return f'''<header class="w head mid"><h1>{self.two_tone(t("Tout ce qu’un bureau doit faire,","Everything a desktop should do,"), t("sans bruit.","quietly."))}</h1><p class="lead">{t("Les habitudes vous sont familières. Les formes, elles, n’appartiennent qu’à Grassfield.","The habits are familiar. The forms are Grassfield’s own.")}</p></header>
<div class="w feat">{"".join(duo(i, *r) for i, r in enumerate(rows))}</div>
<section class="w sec"><h2>{t("Et les petites choses.","And the small things.")}</h2><ul class="grid3">{"".join(f"<li>{svg(i)}<h3>{h}</h3><p>{p}</p></li>" for i, h, p in more)}</ul></section>
<section class="w"><h2>{t("Au bout des doigts.","At your fingertips.")}</h2><p class="lead">{t("La touche Super est celle de Windows, ou Commande. Seule, elle ouvre les apps.","The Super key is the Windows key, or Command. On its own, it opens the apps.")}</p><dl class="keys">{"".join(f"<div><dt>{n}</dt><dd>{" ".join(f"<kbd>{k}</kbd>" for k in ks.split(","))}</dd></div>" for n, ks in keys)}</dl></section>
{self.end()}'''

    # ---- install
    def install(self):
        t, u = self.t, self.u
        check = "curl -fsSLO https://packages.grassfield.site/install/grassfield-install.sh\nsha256sum grassfield-install.sh"
        steps = [(t("Il vérifie votre ordinateur","It checks your computer"), t("S’il manque quelque chose, il dit quoi et comment le corriger. Si des mises à jour attendent, il propose d’abord celle d’Omarchy.","If something is missing, it says what and how to fix it. If updates are waiting, it offers Omarchy’s own update first.")),
            (t("Il montre son plan","It shows its plan"), t("Ce qui change, ce qui ne change pas, la durée et comment revenir. Vous confirmez, avec votre mot de passe.","What changes, what does not, how long it takes and how to go back. You confirm, with your password.")),
            (t("Il installe Grassfield","It installs Grassfield"), t("Il prend d’abord un instantané si ceux d’Omarchy sont en place. Si l’installation échoue avant le premier paquet, il retire ce qu’il avait ajouté. Ensuite, relancez-le : il reprend.","It takes a snapshot first if Omarchy’s are set up. If it fails before the first package is in, it takes back what it had added. After that, run it again: it goes on.")),
            (t("Vous redémarrez une fois","You restart once"), t("L’écran de connexion est celui de Grassfield : tapez votre mot de passe, et c’est prêt. Les mises à jour arrivent ensuite dans Réglages › Général › Mises à jour.","The login screen is Grassfield’s: type your password, and it is ready. Updates then come in Settings › General › Updates."))]
        qa = [(t("Revenir à Omarchy","Go back to Omarchy"), f'<p>{t("Dans Réglages › Général › À la prochaine connexion, choisissez Omarchy, puis fermez la session. Ou dans un terminal :","In Settings › General › At the Next Login, choose Omarchy, then log out. Or in a terminal:")}</p>{self.cmd("grassfield-login set omarchy")}'),
            (t("Tout désinstaller","Uninstall everything"), f'<p>{t("Vos fichiers restent. Vos réglages de Grassfield restent aussi, et le script dit comment les supprimer.","Your files stay. Your Grassfield settings stay too, and the script says how to delete them.")}</p>{self.cmd(RUN + " -s -- --uninstall")}'),
            (t("L’écran est noir, ou le Dock a disparu","The screen is black, or the Dock is gone"), f'<p>{t("Ils reviennent seuls en une minute ou deux. Sinon, ouvrez un terminal avec Super+Entrée et tapez la ligne ci-dessous. Vos fenêtres restent ouvertes.","They come back by themselves in a minute or two. If not, open a terminal with Super+Return and type the line below. Your windows stay open.")}</p>{self.cmd("systemctl --user restart grassfield-shell.service")}'),
            (t("Les fenêtres n’ont plus de barre de titre","Windows have lost their title bars"), f'<p>{t("C’est l’effet d’une mise à jour d’Hyprland. Cliquez la notification qui le dit, ou choisissez Réparer dans Réglages › Fenêtres. En attendant, Super+W ferme une fenêtre.","An update of Hyprland does that. Click the notification that says so, or choose Repair in Settings › Windows. Meanwhile, Super+W closes a window.")}</p>'),
            (t("L’écran reste verrouillé","The screen stays locked"), f'<p>{t("Dix mots de passe faux bloquent le compte deux minutes : attendez, puis réessayez. Si l’écran ne répond plus, ouvrez une console avec Ctrl+Alt+F3, connectez-vous et tapez :","Ten wrong passwords block the account for two minutes: wait, then try again. If the screen no longer answers, open a console with Ctrl+Alt+F3, sign in and type:")}</p>{self.cmd("systemctl --user restart grassfield-security.service")}<p>{t("Ctrl+Alt+F1 ramène au bureau.","Ctrl+Alt+F1 brings the desktop back.")}</p>')]
        guide = GH + "/blob/main/docs/install.md" + t("#français", "#english")
        return f'''<header class="w head mid"><h1>{self.two_tone(t("Installer Grassfield","Install Grassfield"), t("en une ligne.","in one line."))}</h1><p class="lead">{t("Ouvrez un terminal dans Omarchy et collez cette ligne. N’utilisez pas sudo : le script demande votre mot de passe quand il en a besoin.","Open a terminal in Omarchy and paste this line. Do not use sudo: the script asks for your password when it needs it.")}</p></header>
<section class="w"><div class="panel">{self.cmd(RUN)}<h2>{t("Ce qu’il vous faut","What you need")}</h2><ul class="ticks row">{"".join(f"<li>{svg("checkmark")}<span>{x}</span></li>" for x in [t("<b>Omarchy 4.6 ou plus récent</b>, sur Arch Linux x86_64","<b>Omarchy 4.6 or newer</b>, on Arch Linux x86_64"), t("<b>Environ 4 Go libres</b> sur le disque","<b>About 4 GB free</b> on the disk"), t("<b>Un compte administrateur</b> sur l’ordinateur","<b>An administrator account</b> on the computer")])}</ul></div></section>
<section class="w two rule first"><h2>{t("Ce qui se passe","What happens")}</h2><ol class="steps" style="margin:0">{"".join(f"<li><div><h3>{h}</h3><p>{p}</p></div></li>" for h, p in steps)}</ol></section>
<section class="w two rule"><h2>{t("Ce qui change","What changes")}</h2><ul class="ticks" style="margin:0">{"".join(f"<li>{svg("info")}<span>{x}</span></li>" for x in [t("<b>L’écran de connexion</b> devient celui de Grassfield, et Grassfield démarre par défaut.","<b>The login screen</b> becomes Grassfield’s, and Grassfield starts by default."), t("<b>Un dépôt pacman</b> est ajouté, avec sa clé de signature.","<b>A pacman repository</b> is added, with its signing key."), t("<b>L’écran de démarrage</b> change aussi sur certains ordinateurs, et l’image de démarrage est alors reconstruite. L’instantané ne couvre pas <code>/boot</code>.","<b>The start screen</b> changes too on some computers, and the boot image is then rebuilt. The snapshot does not cover <code>/boot</code>."), t("<b>Les liens</b> s’ouvrent dans Sanaga, le navigateur livré avec. Vous pouvez en choisir un autre dans Réglages.","<b>Links</b> open in Sanaga, the browser that comes with it. You can choose another one in Settings."), t("<b>Les fichiers d’Omarchy</b> ne sont pas touchés. Désinstaller remet les écrans de connexion et de démarrage d’avant.","<b>Omarchy’s files</b> are not touched. Uninstalling puts the earlier login and start screens back.")])}</ul></section>
<section class="w two rule"><div><h2>{t("Lire le script d’abord","Read the script first")}</h2></div><div><p>{t("Téléchargez-le et calculez sa somme de contrôle.","Download it and work out its checksum.")}</p>{self.cmd(check, True)}
<p style="margin-top:30px">{t("Elle doit être exactement celle-ci. Cette copie vient de ce site, pas du serveur de paquets : si les deux diffèrent, ne lancez pas le script et écrivez à security@grassfield.site.","It must be exactly this one. This copy comes from this site, not from the package server: if the two differ, do not run the script and write to security@grassfield.site.")}</p><p class="fp">{SUM}</p>
<p style="margin-top:30px">{t("Lisez-le (la touche Q ferme la lecture), puis lancez-le.","Read it (the Q key closes it), then run it.")}</p>{self.cmd("less grassfield-install.sh")}{self.cmd("bash grassfield-install.sh")}
<h3 style="margin-top:28px">{t("Empreinte de la clé de signature","Fingerprint of the signing key")}</h3><p class="fp">{KEY}</p>
<p class="note">{t("Cette clé devient une clé de confiance pour tous vos dépôts pacman, pas seulement celui de Grassfield : pacman ne sait pas limiter une clé à un dépôt. La désinstallation la retire.","This key becomes trusted by pacman for all your repositories, not only Grassfield’s: pacman cannot limit a key to one repository. Uninstalling removes it.")}</p></div></section>
<section class="w two rule"><h2>{t("Ce qu’il faut savoir","What to know")}</h2><ul class="ticks" style="margin:0">{"".join(f"<li>{svg("info")}<span>{x}</span></li>" for x in [t("<b>C’est une bêta</b>, essayée sur peu d’ordinateurs.","<b>It is a beta</b>, tried on few computers."), t("<b>Il faut Omarchy</b> : il n’y a pas de version pour une autre distribution.","<b>It needs Omarchy</b>: there is no version for another distribution."), t("<b>Français et anglais seulement</b>, pour l’instant.","<b>English and French only</b>, for now."), t("<b>Certaines apps gardent leur barre de titre</b>, comme Chrome, sans le menu de disposition.","<b>Some apps keep their own title bar</b>, such as Chrome, without the layout menu.")])}</ul></section>
<section class="w two rule qa"><div><h2>{t("Revenir, réparer","Go back, repair")}</h2><p class="lead" style="font-size:18px"><a class="more" href="{guide}">{t("Le guide complet","The full guide")}</a></p></div><div>{"".join(f"<details><summary>{h}</summary><div>{b}</div></details>" for h, b in qa)}</div></section>'''

    # ---- privacy: the project's own text, whole
    def privacy(self):
        t = self.t
        src = (R / ("PRIVACY.fr.md" if self.fr else "PRIVACY.md")).read_text()
        body = markdown.markdown(src, extensions=["sane_lists"])
        body = re.sub(r"<h1>.*?</h1>\s*", "", body, count=1, flags=re.S)  # the page has its title already
        body = "".join(x if x.startswith("<") else x.replace("'", "’") for x in re.split(r"(<code>.*?</code>|<[^>]+>)", body, flags=re.S))
        body = re.sub(r'href="(?!https?:|mailto:|#)([^"]+)"', lambda m: f'href="{GH}/blob/main/{m[1]}"', body)
        if self.fr: body = re.sub(r" ([:;?!»])", "\u00a0\\1", body).replace("« ", "«\u00a0")
        return f'''<header class="w head mid"><h1>{self.two_tone(t("Votre vie privée,","Your privacy,"), t("en entier.","in full."))}</h1><p class="lead">{t("Le même texte est dans Grassfield, sous Réglages › Confidentialité et sécurité.","The same text is in Grassfield, under Settings › Privacy & Security.")}</p></header><article class="w"><div class="prose">{body}</div></article>'''

    # ---- about
    def about(self):
        t, u = self.t, self.u
        sec = lambda h, b: f'<section class="w two rule"><h2>{h}</h2><div>{b}</div></section>'
        P = lambda *xs: "".join(f'<p style="margin-bottom:18px;font-size:20px;line-height:1.55">{x}</p>' for x in xs)
        return f'''<header class="land" style="background-image:linear-gradient(rgba(18,24,48,.52),rgba(18,24,48,.42) 60%,transparent),url({self.base}img/art-dawn.svg)"><div class="w mid"><h1>{t("Un nom, un paysage.","A name, a landscape.")}</h1><p class="lead">{t("Grassfield vient des Grassfields, les hauts plateaux de l’Ouest du Cameroun : des collines posées sur une même ligne, la brume du matin, l’herbe haute et la lumière qui la traverse.","Grassfield comes from the Grassfields, the high plateaux of western Cameroon: hills on one line, the morning mist, the tall grass and the light that goes through it.")}</p></div></header>
<div class="w">{self.scr("overview", t("Le bureau de Grassfield : trois bureaux nommés et leurs fenêtres","The Grassfield desktop: three named desktops and their windows"))}</div><div style="height:clamp(50px,7vw,100px)"></div>
{sec(t("Ce qu’on y voit","What you see of it"), P(t("<strong>La Brume</strong> est la matière des panneaux. Elle laisse deviner le fond d’écran et garde le texte lisible.","<strong>The Mist</strong> is what the panels are made of. It lets the wallpaper show a little and keeps the text readable."), t("<strong>La ligne d’horizon</strong> porte les icônes du Dock. Elle s’épaissit sous une app ouverte, et montre partout où en est une tâche.","<strong>The horizon line</strong> carries the icons of the Dock. It thickens under an open app, and shows everywhere how far a task has gone."), t("<strong>Grassfield Sans</strong> est la police du système entier, et de ce site.","<strong>Grassfield Sans</strong> is the typeface of the whole system, and of this site.")))}
{sec(t("Où en est le projet","Where the project stands"), P(t("Grassfield est en bêta. Les versions candidates se suivent, et toutes les parties prévues pour la 1.0 sont en place.","Grassfield is in beta. Release candidates follow one another, and every part planned for 1.0 is in place."), t("Ce qui manque, ce sont des preuves : des mesures sur davantage d’ordinateurs, huit heures d’usage sans défaut, et l’avis de huit personnes qui découvrent le bureau.","What is missing is proof: measurements on more computers, eight hours of use without a fault, and the view of eight people who meet the desktop for the first time.")) + f'<a class="more" href="{GH}/releases">{t("Les versions publiées","The published versions")}</a>')}
{sec(t("Qui le fait","Who makes it"), P(t("Grassfield appartient à Chapdel KAMGA, qui le publie à titre personnel. Il est gratuit : rien n’est vendu, il n’y a ni offre payante ni sponsor.","Grassfield belongs to Chapdel KAMGA, who publishes it personally. It is free of charge: nothing is sold, and there is no paid offer and no sponsor."), t("Une grande partie du code, de la documentation et des dessins a été faite avec un assistant IA, Claude, sous la direction de l’auteur.","Much of the code, of the documentation and of the drawings was made with an AI assistant, Claude, under the author’s direction."), t("Le code est sous licence MIT. Les dessins de Grassfield sont sous licence CC BY-SA 4.0, sauf le logo. Les icônes et les photos venues d’ailleurs gardent la leur.","The code is under the MIT licence. Grassfield’s own drawings are under CC BY-SA 4.0, except the logo. Icons and photographs from elsewhere keep theirs."), t("Ce site est hébergé par Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis. Il ne dépose aucun cookie et ne mesure pas votre visite. Comme tout hébergeur, Cloudflare peut garder des journaux techniques de connexion.","This site is hosted by Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, United States. It sets no cookie and does not measure your visit. Like any host, Cloudflare may keep technical connection logs.")))}
{sec(t("Venez aider","Come and help"), P(t("Essayez Grassfield et racontez ce qui coince. Relisez une traduction. Corrigez un défaut. Chaque retour rapproche la 1.0.","Try Grassfield and tell us what gets in the way. Read a translation again. Repair a fault. Every report brings 1.0 closer.")) + f'<div class="acts" style="margin-top:8px"><a class="btn" href="{GH}/discussions">{t("Poser une question","Ask a question")}</a><a class="btn alt" href="{GH}/blob/main/CONTRIBUTING.md">{t("Participer","Take part")}</a></div>')}'''

    def view(self, page):
        t = self.t
        return f'<a class="skip" href="#{"main-" + SLUG[page][0 if self.fr else 1]}">{t("Aller au contenu","Skip to content")}</a>{self.nav(page)}<main id="main-{SLUG[page][0 if self.fr else 1]}" tabindex="-1" style="outline:0">{getattr(self, page)()}</main>{self.foot()}'
    def title(self, page):
        t = self.t
        return {"home": t("Grassfield, un bureau calme pour Omarchy","Grassfield, a calm desktop for Omarchy"), "discover": t("Découvrir Grassfield","Discover Grassfield"), "install": t("Installer Grassfield","Install Grassfield"), "privacy": t("Confidentialité · Grassfield","Privacy · Grassfield"), "about": t("À propos de Grassfield","About Grassfield")}[page]

DESC = {"home": ("Un bureau calme et complet pour Omarchy, en français et en anglais. Gratuit, ouvert, sans compte.", "A calm, complete desktop for Omarchy, in English and French. Free, open, no account."),
    "discover": ("Les fenêtres, les bureaux, la recherche, les réglages rapides, José et les raccourcis de Grassfield.", "Grassfield’s windows, desktops, search, quick settings, José and keyboard shortcuts."),
    "install": ("La commande d’installation de Grassfield, ce qu’elle change, comment vérifier le script et comment revenir à Omarchy.", "The command that installs Grassfield, what it changes, how to check the script and how to go back to Omarchy."),
    "privacy": ("Ce que Grassfield envoie, à qui, et ce qu’il garde sur votre ordinateur.", "What Grassfield sends, to whom, and what it keeps on your computer."),
    "about": ("D’où vient Grassfield, qui le fait, où il en est et comment aider.", "Where Grassfield comes from, who makes it, where it stands and how to help.")}
def url(page, fr):
    return f"{SITE}/{'fr' if fr else 'en'}/" + ("" if page == "home" else SLUG[page][0 if fr else 1])
def alternates(page):  # the bare address chooses a language, so it stands for the two home pages; elsewhere English is for everybody else
    other = SITE + "/" if page == "home" else url(page, False)
    return [("fr", url(page, True)), ("en", url(page, False)), ("x-default", other)]
def meta(here, page, lang, title, desc):
    """What search engines and link previews read, with whole addresses as both ask. tools/og.mjs draws the picture."""
    alt = {"fr": "Le logo de Grassfield, « Votre bureau. Plus calme. » et une fenêtre de Fichiers devant des collines", "en": "The Grassfield logo, “Your desktop. Calmer.” and a Files window in front of hills"}[lang]
    og = {"type": "website", "site_name": "Grassfield", "title": title, "description": desc, "url": here, "locale": {"fr": "fr_FR", "en": "en_GB"}[lang], "locale:alternate": {"fr": "en_GB", "en": "fr_FR"}[lang],
        "image": f"{SITE}/img/og-{lang}.jpg", "image:width": "1200", "image:height": "630", "image:alt": alt}
    return (f'<meta name="description" content="{html.escape(desc)}"><link rel="canonical" href="{here}">'
        + "".join(f'<link rel="alternate" hreflang="{l}" href="{a}">' for l, a in alternates(page))
        + "".join(f'<meta property="og:{k}" content="{html.escape(v)}">' for k, v in og.items()) + '<meta name="twitter:card" content="summary_large_image">')
def data(fr):
    """Structured data of the home pages: only what the pages say too."""
    site = {"@type": "WebSite", "@id": SITE + "/#site", "name": "Grassfield", "url": SITE + "/", "inLanguage": ["fr", "en"]}
    app = {"@type": "SoftwareApplication", "name": "Grassfield", "description": DESC["home"][0 if fr else 1], "url": url("home", fr), "image": f"{SITE}/img/og-{'fr' if fr else 'en'}.jpg", "applicationCategory": "DesktopEnhancementApplication",
        "operatingSystem": "Omarchy 4.6+ (Arch Linux, x86_64)", "inLanguage": ["fr", "en"], "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"},
        "downloadUrl": url("install", fr), "sameAs": GH, "author": {"@type": "Person", "name": "Chapdel KAMGA"}, "isPartOf": {"@id": SITE + "/#site"}}
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": [site, app]}, ensure_ascii=False).replace("<", "\\u003c") + "</script>"
def sitemap():
    one = lambda p, fr: f"<url><loc>{url(p, fr)}</loc>" + "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{a}"/>' for l, a in alternates(p)) + "</url>\n"
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "".join(one(p, fr) for p in SLUG for fr in (True, False)) + "</urlset>\n"
ROOT = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Grassfield</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/img/icon.svg"><link rel="stylesheet" href="/site.css">%s</head><body><main class="w head" style="min-height:80vh">%s<p class="lead"><a class="more" lang="fr" href="/fr/">Grassfield en français</a><br><a class="more" href="/en/">Grassfield in English</a></p></main></body></html>
"""
USED = {"bare", "bare-dark", "hoop-left", "hoop-right", "whites", "irises", "head", "lashes", "brows", "smile", "scarf-pink", "knot-pink"}

def assets():
    for d in ("fr", "en"): shutil.rmtree(D / d, ignore_errors=True)  # a page that changed its name leaves nothing behind
    for d in ("fr", "en", "img/jose", "fonts"): (D / d).mkdir(parents=True, exist_ok=True)
    for f in (S / "src").iterdir(): shutil.copy(f, D)
    for f in (S / "assets").iterdir():
        if f.suffix in (".woff2", ".txt"): shutil.copy(f, D / "fonts")
        if f.name.startswith("art-"): shutil.copy(f, D / "img")
    for a in ("Activity", "Apps", "Connect", "Files", "Memos", "Messages", "Passwords", "Phone", "Preview", "Screenshot", "Settings", "Store", "Terminal"):
        shutil.copy(R / f"branding/icons/apps/org.grassfield.{a}.svg", D / f"img/app-{a}.svg")
    for n in USED: shutil.copy(R / f"ui/Grassfield/Ui/jose/{n}.svg", D / "img/jose")
    shutil.copy(R / "branding/brandkit-proposal/assets/symbol-green.svg", D / "img/icon.svg")

def pages():
    for fr in (True, False):
        s = Site(fr, False)
        for p in SLUG:
            lang, desc = "fr" if fr else "en", DESC[p][0 if fr else 1]
            (D / ("fr" if fr else "en") / (("index" if p == "home" else SLUG[p][0 if fr else 1]) + ".html")).write_text(f'<!DOCTYPE html>\n<html lang="{"fr" if fr else "en"}"><head><meta charset="utf-8"><title>{s.title(p)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">{meta(url(p, fr), p, lang, s.title(p), desc)}{data(fr) if p == "home" else ""}<link rel="icon" href="../img/icon.svg"><link rel="stylesheet" href="../site.css"></head><body>{s.view(p)}<script src="../site.js"></script></body></html>')
    (D / "index.html").write_text(ROOT % (meta(SITE + "/", "home", "en", "Grassfield", " ".join(DESC["home"])) + '<script src="/start.js"></script>', "<h1>Grassfield</h1>"))
    (D / "404.html").write_text(ROOT % ("", '<h1><span lang="fr">Page introuvable.</span> Page not found.</h1>'))
    (D / "sitemap.xml").write_text(sitemap())

def preview():
    """One document with the ten views, for a place that shows a single page. Never deployed."""
    V = S / "preview"
    shutil.copytree(D, V, dirs_exist_ok=True)
    views = "".join(f'<div class="view" id="v-{SLUG[p][0 if fr else 1]}" lang="{"fr" if fr else "en"}"{"" if fr and p == "home" else " hidden"}>{Site(fr, True).view(p)}</div>\n' for fr in (True, False) for p in SLUG)
    route = '''{const go=()=>{const k=location.hash.slice(1),v=document.getElementById('v-'+k)||(k?null:document.getElementById('v-accueil'));if(!v){document.getElementById(k)?.focus();return}for(const x of document.querySelectorAll('.view'))x.hidden=x!==v;document.documentElement.lang=v.lang;scrollTo(0,0)};addEventListener('hashchange',go);go()}'''
    (V / "index.html").write_text(f'<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><title>Site Grassfield</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="stylesheet" href="site.css"></head><body>{views}<script>{route}</script><script src="site.js"></script></body></html>')

if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--preview", action="store_true", help="also write preview/index.html, every page in one document")
    args = args.parse_args()
    if not (R / "ui/Grassfield/Ui/jose").is_dir(): sys.exit(f"no checkout of grassfield at {R}: set GRASSFIELD")
    assets()
    pages()
    if args.preview: preview()
