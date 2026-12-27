#!/usr/bin/env python3
"""Turn the book PDFs into the reader's JSON and images (src/renderer/public/books/).

    pip install pymupdf
Books already converted are kept, so only new ones need their PDF; --all converts everything again.
    python3 scripts/import-books.py <folder holding the PDFs> [more folders...]

A build tool only: nothing here ships with the game. The printed tables of contents and page
numbers are left out, because the reader has its own contents. Everything else is kept.
"""
import json, re, sys, glob, os, collections, concurrent.futures
import pymupdf

# id, title, pattern the file name matches
BOOKS = [
    ('wars1', 'The Pleiadian Wars, Volume 1', 'VOLUME_1_THE_PLEIADIAN'),
    ('wars2', 'The Pleiadian Wars, Volume 2', 'VOLUME_2_THE_PLEIADIAN'),
    ('wars3', 'The Pleiadian Wars, Volume 3', 'VOLUME_3_THE_PLEIADIAN'),
    ('regression', 'Anātmanic Divine Regression', 'DIVINE_REGRESSION'),
    ('middle', 'The Middle Way of Emptiness', 'Middle_Way'),
    ('usthem', 'The Lie of “Us Versus Them”', 'Us_Versus'),
    ('antilogos', 'Against the Anti-Logos System', 'Anti-Logos'),
    ('commons', 'The Commons of the Logos', 'Commons'),
    ('karmic', 'Karmic Forms in the Personal Planet', 'Karmic'),
    ('madness', 'The Accusation of Madness', 'Madness'),
    ('applause', 'The Applause-Seeking NPC', 'Applause'),
    ('castrated', 'Spiritually Castrated', 'Castrated'),
    ('open', 'The Open Circle of Krishna', 'Open_Circle'),
    ('devotional', 'The Devotional Face of Emptiness', 'Devotional_Face'),
    ('vs1', 'Vishnu and Shiva: Two Gods, Neither Two Nor One, Volume 1', 'VOLUME_1_VISHNU'),
    ('vs2', 'Vishnu and Shiva: Two Gods, Neither Two Nor One, Volume 2', 'VOLUME_2_VISHNU'),
    ('capitalism', 'Against Capitalism: A Commonwealth Humanist Manifesto', 'Against_Capitalism'),
    ('commugnostic', 'The Commugnostic Manifesto', 'COMMUGNOSTIC'),
    ('idealism1', 'The Manifesto of Spiritual Revolutionary Idealism, Volume I', 'Idealism[ _]VOLUME[ _]I[ _]-'),
    ('idealism2', 'The Manifesto of Spiritual Revolutionary Idealism, Volume II', 'Idealism[ _]VOLUME[ _]II[ _]-'),
    ('national', 'The Reedian National Anarchism Manifesto', 'NATIONAL[ _]ANARCHISM'),
    ('sapphire1', 'The Sapphire Commonwealth, Part 1', 'Sapphire[ _]Commonwealth[ _]Part[ _]1'),
    ('sapphire2', 'The Sapphire Commonwealth, Part 2', 'Sapphire[ _]Commonwealth[ _]Part[ _]2'),
    ('atman1', 'Beyond Ātman, Volume I', r'tman_VOLUME_I\.'),
    ('atman2', 'Beyond Ātman, Volume II', r'tman_VOLUME_II\.'),
    ('ordinary', 'Awakening in the Ordinary', 'Awakening_in_the_Ordinary'),
    ('blood', 'Beyond Blood and Nation', 'Blood_and_Nation'),
    ('labels', 'Beyond Labels: Sexuality, Impermanence, and Freedom from Clinging', 'Beyond_Labels'),
    ('npcmeme', 'Beyond the NPC Meme', 'BEYOND_THE_NPC'),
    ('antichrist1', 'Capitalism as Antichrist System, Part 1', 'Antichrist_System_PART_1'),
    ('antichrist2', 'Capitalism as Antichrist System, Part 2', 'Antichrist_System_PART_2'),
    ('antichrist3', 'Capitalism as Antichrist System, Part 3', 'Antichrist_System_PART_3'),
    ('antichrist4', 'Capitalism as Antichrist System, Part 4', 'Antichrist_System_PART_4'),
    ('magick', 'Magick Within a World of Conditions', 'MAGICK'),
    ('minhapiism', 'Min-Hapiism: The Book of the Green Silence', 'Green_Silence'),
    ('nothingfixed', 'Nothing Fixed, Nothing Meaningless', 'Nothing_Fixed'),
    ('hylic', 'NPC-Hylic Consciousness and the Matrix of Forgetfulness', 'NPC-Hylic'),
    ('disgustism', 'Ontological Disgustism', 'DISGUSTISM'),
    ('servants', 'Servants of the Matrix', 'Servants_of_the_Matrix'),
    ('feeling', 'The Commonwealth of Feeling', 'COMMONWEALTH_OF_FEELING'),
    ('mmanifesto', 'The Manifesto of the Middle Way', 'Manifesto_of_the_Middle_Way'),
    ('heaven1', 'The Middle Heaven, Volume I', 'Middle_Heaven_VOLUME_I_of'),
    ('heaven2', 'The Middle Heaven, Volume II', 'Middle_Heaven_VOLUME_II_of'),
    ('heaven3', 'The Middle Heaven, Volume III', 'Middle_Heaven_VOLUME_III_'),
    ('mway1', 'The Middle Way of Moshe Reed, Volume I', 'Way_of_Moshe_Reed_VOLUME_I_'),
    ('mway2', 'The Middle Way of Moshe Reed, Volume II', 'Way_of_Moshe_Reed_VOLUME_II_'),
    ('openhand', 'The Open Hand', 'The_Open_Hand'),
    ('openmiddle1', 'The Open Middle, Volume I', r'Open_Middle_VOLUME_I\.'),
    ('openmiddle2', 'The Open Middle, Volume II', r'Open_Middle_VOLUME_II\.'),
    ('origin1', 'The Origin of the Moshe Reed Philosophy, Volume I', r'ORIGIN_OF_THE_MOSHE_REED_PHILOSOPHY_VOLUME_I\.'),
    ('origin2', 'The Origin of the Moshe Reed Philosophy, Volume II', r'ORIGIN_OF_THE_MOSHE_REED_PHILOSOPHY_VOLUME_II\.'),
    ('philosophy1', 'The Philosophy of Moshe Reed, Volume I', r'The_Philosophy_of_Moshe_Reed_VOLUME_I\.'),
    ('philosophy2', 'The Philosophy of Moshe Reed, Volume II', r'The_Philosophy_of_Moshe_Reed_VOLUME_II\.'),
    ('manypref', 'The Preference for the Many', 'Preference_for_the_Many'),
    ('tiamat', 'The Scripture of Tiamat and Absu', 'TIAMAT AND ABSU'),
    ('transgender', 'Spiritually Transgender', r'Spiritually_Transgender'),
    ('nyssa', 'St. Gregory of Nyssa and Scripture on the Evils of Slave-Owning', r'Gregory_of_Nyssa'),
    ('larp1', 'The Adulting LARP, Volume I', r'Adulting_LARP_VOLUME_I\.'),
    ('larp2', 'The Adulting LARP, Volume II', r'Adulting_LARP_VOLUME_II\.'),
    ('larp3', 'The Adulting LARP, Volume III', r'Adulting_LARP_VOLUME_III\.'),
    ('larp4', 'The Adulting LARP, Volume IV', r'Adulting_LARP_VOLUME_IV\.'),
    ('androgyne1', 'The Androgynous Spirit, Volume I', r'Androgynous_Spirit_VOLUME_I_of'),
    ('androgyne2', 'The Androgynous Spirit, Volume II', r'Androgynous_Spirit_VOLUME_II_of'),
    ('androgyne3', 'The Androgynous Spirit, Volume III', r'Androgynous_Spirit_VOLUME_III_of'),
    ('demiurge1', 'The Demiurge Was Never Elsewhere, Part 1', r'Never_Elsewhere_PART_1_'),
    ('demiurge2', 'The Demiurge Was Never Elsewhere, Part 2', r'Never_Elsewhere_PART_2_'),
    ('demiurge3', 'The Demiurge Was Never Elsewhere, Part 3', r'Never_Elsewhere_PART_3_'),
    ('truth', 'The Disappointing Truth', r'Disappointing_Truth'),
    ('falseprophet', 'The False Prophet and the Fragmented Revelation', r'False_Prophet'),
    ('goloka', 'The Goloka Transformation Sūtra', r'Goloka_Transformation'),
    ('buddhagospel', 'The Gospel According to the Blessed Buddha', r'Gospel_According_to_the_Blessed'),
    ('lastdeath1', 'The Gospel of the Last Death, Part 1', r'LAST_DEATH_PART_1'),
    ('lastdeath2', 'The Gospel of the Last Death, Part 2', r'LAST_DEATH_PART_2'),
    ('lastdeath3', 'The Gospel of the Last Death, Part 3', r'LAST_DEATH_PART_3'),
    ('lastdeath4', 'The Gospel of the Last Death, Part 4', r'LAST_DEATH_PART_4'),
    ('logosgospel', 'The Gospel of the Logos', r'Gospel_of_the_Logos'),
    ('light1', 'The Great Race of Light, Volume I', r'Race_of_Light_VOLUME_I_of'),
    ('light2', 'The Great Race of Light, Volume II', r'Race_of_Light_Volume_II_of'),
    ('brahma', 'The Heaven of Brahmā', r'HEAVEN_OF_BRAHM'),
    ('cave', 'The Hidden Book of the Cave of Glass', r'Cave_of_Glass'),
    ('genesis', 'The Hidden Genesis', r'Hidden_Genesis'),
    ('hiero', 'The Hiero-Elect', r'Hiero-Elect'),
    ('israel', 'The Israel of God', r'Israel_of_God'),
    ('kali1', 'The Joyful Path Through Kali Yuga, Volume I', r'Kali_Yuga_VOLUME_I\.'),
    ('kali2', 'The Joyful Path Through Kali Yuga, Volume II', r'Kali_Yuga_VOLUME_II\.'),
    ('throne', 'Beyond the Throne of Ignorance', r'Beyond_the_Throne'),
    ('veil', 'Beyond the Veil', r'Beyond_the_Veil'),
    ('violence', 'From Violence to Commonwealth', r'From_Violence_to_Commonwealth'),
    ('nations', 'Israel Among the Nations', r'ISRAEL_AMONG_THE_NATIONS'),
    ('josephsmith', 'Joseph Smith Defended', r'JOSEPH_SMITH_DEFENDED'),
    ('saturn', 'Prime Earth and the Saturn–Moon Matrix', r'Saturn_Moon_Matrix'),
    ('hyperuniversal', 'Radical Hyper-Universalism', r'Hyper-Universalism'),
    ('predestination', 'Radical Predestination', r'Radical_Predestination'),
    ('sabaoth', 'Sabaoth Brahma', r'Sabaoth_Brahma'),
    ('onekrishna', 'Śrī Min-Hapi: The Sutra of the One Krishna', r'Sutra_of_the_One_Krishna'),
    ('akshobhya', 'The Adamantine Akṣobhyavyūha', r'ADAMANTINE_AK'),
    ('adversary', 'The Adversary and the Argument', r'THE_ADVERSARY_AND'),
    ('bridal1', 'The Bridal Mystery of the Uncreated Sun, Volume 1', r'Uncreated_Sun_VOLUME_1'),
    ('bridal2', 'The Bridal Mystery of the Uncreated Sun, Volume 2', r'Uncreated_Sun_VOLUME_2'),
    ('bridal3', 'The Bridal Mystery of the Uncreated Sun, Volume 3', r'Uncreated_Sun_VOLUME_3'),
    ('bridal4', 'The Bridal Mystery of the Uncreated Sun, Volume 4', r'Uncreated_Sun_PART_4'),
    ('exile', 'The Exile of the Pneumatic', r'Exile_of_the_Pneumatic'),
    ('omnism', 'The Gospel of Omnism', r'Gospel_of_Omnism'),
    ('ecstatica', 'The Liber Ecstatica de Min-Hapi', r'LIBER_ECSTATICA'),
    ('mark', 'The Mark of Initiation', r'MARK_OF_INITIATION'),
    ('odom', 'The Odom Revelation', r'Odom_Revelation'),
    ('others1', 'The Problem Is Other People, Volume I', r'OTHER_PEOPLE_VOLUME_I\.'),
    ('others2', 'The Problem Is Other People, Volume II', r'OTHER_PEOPLE_VOLUME_II\.'),
    ('ishmael', 'The Prophecy of Ishmael and the Victorious Logos', r'Prophecy_of_Ishmael'),
    ('purpose', 'The Purpose of Life', r'PURPOSE_OF_LIFE'),
    ('ratnasambhava', 'The Ratnasambhava Sūtra', r'Ratnasambhava'),
    ('forgetfulness', 'The Saturn of Forgetfulness', r'SATURN_OF_FORGETFULNESS'),
    ('smiling', 'The Smiling Archon', r'Smiling_Archon'),
    ('unboundless', 'The Sūtra of Compassion Unboundless', r'Compassion_Unboundless'),
    ('mirror', 'The Unmoving Mirror', r'Unmoving_Mirror'),
    ('soulhealer', 'The Veil of Soul Healer', r'Veil_of_Soul_Healer'),
    ('wounded', 'The Wounded Cosmos', r'Wounded_Cosmos'),
    ('angels1', 'Angels, Demons, and the Lordship of Christ, Volume 1', r'CHRIST_VOLUME_1'),
    ('angels2', 'Angels, Demons, and the Lordship of Christ, Volume 2', r'CHRIST_VOLUME_2'),
    ('sean', 'Sean of Rural Oregon as the Father, Son, and Holy Spirit', r'Sean_of_Rural_Oregon'),
    ('mandala', 'The Christian Mandala of Christ and the Holy Angels', r'Christian_Mandala'),
    ('difference', 'The Difference That Does Not Divide', r'Difference_That_Does_Not_Divide'),
    ('distance', 'The Distance from the Good', r'DISTANCE_FROM_THE_GOOD'),
    ('eternal1', 'The Eternal Mystery, Part 1', r'Eternal_Mystery_PART_1'),
    ('eternal2', 'The Eternal Mystery, Part 2', r'Eternal_Mystery_PART_2'),
    ('garden', 'The Garden, the Cross, and the Boundless River', r'Boundless_River'),
    ('ginger', 'The Ginger Gnostic', r'GINGER_GNOSTIC'),
    ('reedgospel', 'The Gospel According to Prophet Moshe Reed', r'Gospel_According_to_Prophet_Moshe'),
    ('nazarene1', 'The Gospel of Jesus the Nazarene, Part 1', r'Nazarene_PART_1'),
    ('nazarene2', 'The Gospel of Jesus the Nazarene, Part 2', r'Hidden_Tradition_of_Seth_PART_2'),
    ('emptiness', 'The Gospel of the Emptiness', r'Gospel_of_the_Emptiness'),
    ('law', 'The Law of the Victorious Logos', r'Law_of_the_Victorious_Logos'),
    ('kaelion', 'The Gospel of Kaelion', r'KAELION'),
    ('thought', 'Moshe Reed Thought', r'Moshe_Reed_Thought'),
    ('catholicity', 'The Catholicity of the Victorious Logos', r'Catholicity_of_the_Victorious'),
    ('neoshamanic', 'The Eternal Mystery: The Neo-Shamanic Path of Moshe Reed', r'Neo-Shamanic'),
    ('vault1', 'The Glass Vault, Part 1', r'GLASS_VAULT_PART_1'),
    ('vault2', 'The Glass Vault, Part 2', r'GLASS_VAULT_PART_2'),
    ('knights', 'The Knights of the Hidden Sun', r'Knights_of_the_Hidden_Sun'),
    ('throneoflogos', 'The Throne of the Logos', r'THRONE_OF_THE_LOGOS'),
    ('crown', 'The Crown Beyond Earth', r'Crown Beyond Earth'),
    ('lurianic', 'Understanding Lurianic Mysticism: The Cosmic Drama of Creation and Restoration', r'Cosmic_Drama'),
    ('lurianic1', 'Understanding Lurianic Mysticism: Divine Manifestation and Cosmic Restoration, Volume 1', r'VOLUME_1_Understanding_Lurianic'),
    ('lurianic2', 'Understanding Lurianic Mysticism: Divine Manifestation and Cosmic Restoration, Volume 2', r'VOLUME_2_Understanding_Lurianic'),
    ('grace1', 'Independent Grace Baptist Universalism, Volume 1', r'VOLUME_1_Independent_Grace'),
    ('grace2', 'Independent Grace Baptist Universalism, Volume 2', r'VOLUME_2_Independent_Grace'),
    ('grace3', 'Independent Grace Baptist Universalism, Volume 3', r'VOLUME_3_Independent_Grace'),
    ('tree1', 'The Christian Tree of Grace, Volume 1', r'VOLUME_1_The_Christian_Tree'),
    ('tree2', 'The Christian Tree of Grace, Volume 2', r'VOLUME_2_The_Christian_Tree'),
    ('syndic1', 'The Manifesto of Liberal National Syndicalism, Volume 1', r'VOLUME_1_THE_MANIFESTO_OF_LIBERAL'),
    ('syndic2', 'The Manifesto of Liberal National Syndicalism, Volume 2', r'VOLUME_2_THE_MANIFESTO_OF_LIBERAL'),
    ('syndic3', 'The Manifesto of Liberal National Syndicalism, Volume 3', r'VOLUME_3_THE_MANIFESTO_OF_LIBERAL'),
    ('heavens1', 'The Seven Heavens of the Victorious Logos, Volume 1', r'VOLUME_1_The_Seven_Heavens'),
    ('heavens2', 'The Seven Heavens of the Victorious Logos, Volume 2', r'VOLUME_2_The_Seven_Heavens'),
    ('gnostics1', 'Against the Gnostics, Volume I', r'VOLUME_I_AGAINST_THE_GNOSTICS'),
    ('gnostics2', 'Against the Gnostics, Volume II', r'VOLUME_II_AGAINST_THE_GNOSTICS'),
    ('gods', 'When the Gods Spoke', r'When_the_Gods_Spoke'),
    ('suchness1', 'The Book of Imperturbable Suchness, Part 1', r'Imperturbable_Suchness_Part_1'),
    ('suchness2', 'The Book of Imperturbable Suchness, Part 2', r'Imperturbable_Suchness_Part_2'),
    ('disease1', 'The Disease of Existence, Part 1', r'DISEASE_OF_EXISTENCE_PART_1'),
    ('disease2', 'The Disease of Existence, Part 2', r'DISEASE_OF_EXISTENCE_PART_2'),
    ('disease3', 'The Disease of Existence, Part 3', r'DISEASE_OF_EXISTENCE_PART_3'),
    ('disease4', 'The Disease of Existence, Part 4', r'DISEASE_OF_EXISTENCE_PART_4'),
    ('martia1', 'The Martiavyūha Sūtra, Part 1', r'Martiavy.*PART_1'),
    ('martia2', 'The Martiavyūha Sūtra, Part 2', r'Martiavy.*PART_2'),
    ('tiamatic', 'The Tiamatic Prison and the Pleroma', r'TIAMATIC_PRISON'),
    ('unshaken', 'The Unshaken Sutra', r'Unshaken_Sutra'),
    ('faith1', 'The Way of Adamantine Faith, Volume 1', r'Adamantine[ _]Faith[ _]VOLUME[ _]1[ _]OF'),
    ('faith2', 'The Way of Adamantine Faith, Volume 2', r'Adamantine[ _]Faith[ _]VOLUME[ _]2[ _]OF'),
    ('faith3', 'The Way of Adamantine Faith, Volume 3', r'Adamantine[ _]Faith[ _]VOLUME[ _]3[ _]OF'),
    ('faith4', 'The Way of Adamantine Faith, Volume 4', r'Adamantine[ _]Faith[ _]VOLUME[ _]4[ _]OF'),
    ('faith5', 'The Way of Adamantine Faith, Volume 5', r'Adamantine[ _]Faith[ _]VOLUME[ _]5[ _]OF'),
    ('notone', 'The World That Was Not One', r'WORLD_THAT_WAS_NOT_ONE'),
]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'renderer', 'public', 'books')

clean = lambda s: re.sub(r'\s+', ' ', s.replace('\u200b', '')).strip()
norm = lambda s: re.sub(r'[\W_]+', '', s).lower()
is_contents = lambda text: len(re.findall(r'\.{6,}', text)) >= 3


# books typeset differently: the size at which a line is a chapter heading, running heads to drop,
# whether a numbered verse starts its own paragraph, and whether the PDF outline is worth following
TYPESET = {'bridal2': dict(chapter=12.9, outline=False), 'logosgospel': dict(chapter=12.9, running_head=9.0, verses=True)}


def page_lines(page, running_head=0):
    out, images = [], []
    for block in page.get_text('dict', flags=pymupdf.TEXT_PRESERVE_WHITESPACE | pymupdf.TEXT_PRESERVE_IMAGES)['blocks']:
        if block['type'] == 1:
            images.append(block)
            continue
        for line in block['lines']:
            spans = line['spans']
            raw = ''.join(s['text'] for s in spans)
            if not clean(raw):
                continue
            x0, y0, x1, y1 = line['bbox']
            out.append(dict(raw=raw, x0=x0, y0=y0, x1=x1, y1=y1, size=round(max(s['size'] for s in spans if s['text'].strip()), 1)))
    out.sort(key=lambda l: (round(l['y0']), l['x0']))
    # drop a running head at the top of the page
    out = [l for l in out if not (l['size'] < running_head and l['y0'] < page.rect.height * 0.12)]
    # drop the page number
    out = [l for l in out if not (re.fullmatch(r'\s*\d{1,4}\s*', l['raw']) and l['y0'] > page.rect.height * 0.8)]
    return out, images


def kind_of(line, text, chapter=None):
    if chapter and line['size'] >= chapter: return 'h1'
    if line['size'] >= 19: return 'h1'
    if line['size'] >= 15: return 'h2'
    if line['size'] >= 12.4: return 'h3'
    if re.match(r'^[●•○▪]', text): return 'li'
    if line['x0'] >= 95: return 'quote'
    return 'p'


def join(a, b):
    """Lines keep their trailing space when the wrap fell between words. A trailing zero-width space
    marks a deliberate line break and never reaches here."""
    if a.endswith((' ', '-', '—', '/')) or b.startswith(' '):
        return a + b
    return a + ' ' + b


def cut_by_headings(items, cuts):
    """One section per chapter-sized heading; long chapters are divided again at their subheadings."""
    words = lambda a, b: sum(len(it.get('text', '').split()) for it in items[a:b])
    def starts(kind):
        out = []
        for i, it in enumerate(items):
            if it['kind'] != kind: continue
            # headings stacked together (book, chapter) open one section
            if i and items[i - 1]['kind'].startswith('h'): continue
            out.append(i)
        return out
    def name(i):
        parts = []
        while i < len(items) and items[i]['kind'].startswith('h') and len(parts) < 2 and (not parts or items[i]['kind'] == 'h1'):
            parts.append(items[i]['text']); i += 1
        # a book banner repeated above each chapter adds nothing to the contents list
        if len(parts) > 1 and parts[0].startswith('Book '): parts = parts[1:]
        title = ' · '.join(parts)
        # chapters divided into named Parts: show which Part this is
        if i < len(items) and items[i]['kind'] == 'h2' and items[i]['text'].startswith('Part ') and title.startswith('Chapter '):
            title = f"{title.split(' — ')[0]} · {items[i]['text']}"
        return title[:120]
    big = starts('h1')
    for n, i in enumerate(big):
        cuts[i] = (name(i), 1)
    edges = [0] + big + [len(items)]
    subs = starts('h2')
    for a, b in zip(edges, edges[1:]):
        if words(a, b) <= 2500: continue
        last = a
        for i in subs:
            if a < i < b and words(last, i) > 600:
                cuts[i] = (name(i), 2)
                last = i


def convert(path, bid, title):
    doc = pymupdf.open(path)
    style = TYPESET.get(bid, {})
    items = []  # dict(kind, text | rows | file, page)
    skipped = set()
    os.makedirs(OUT, exist_ok=True)
    pics = 0
    for pno, page in enumerate(doc):
        if is_contents(page.get_text()):
            skipped.add(pno)
            continue
        lines, images = page_lines(page, style.get('running_head', 0))
        # tables are drawn with rules, so a page without drawings cannot hold one
        tables = page.find_tables().tables if page.get_drawings() else []
        rows_at = []
        for t in tables:
            box = pymupdf.Rect(t.bbox)
            inside = [l for l in lines if box.contains(pymupdf.Point((l['x0'] + l['x1']) / 2, (l['y0'] + l['y1']) / 2))]
            rows = []
            used = set()
            for row in t.rows:
                cells = []
                for cell in row.cells:
                    text = ''
                    if cell:
                        r = pymupdf.Rect(cell)
                        for i, l in enumerate(inside):
                            if i not in used and r.contains(pymupdf.Point((l['x0'] + l['x1']) / 2, (l['y0'] + l['y1']) / 2)):
                                if text and not text.endswith((' ', '-')) and l['raw'][:1].isupper(): text += ' '
                                text += l['raw']
                                used.add(i)
                    cells.append(clean(text))
                if any(cells): rows.append(cells)
            if not rows: continue
            claimed = [inside[i] for i in used]
            lines = [l for l in lines if l not in claimed]
            rows_at.append((box.y0, dict(kind='table', rows=rows, page=pno)))
        for img in images:
            info_w, info_h = img['width'], img['height']
            if info_w < 200 or info_h < 200: continue
            # render what the page shows, so transparency and masks come out as printed
            clip = pymupdf.Rect(img['bbox']) & page.rect
            pix = page.get_pixmap(clip=clip, dpi=int(min(190, 1100 * 72 / max(clip.width, clip.height))), alpha=False)
            pics += 1
            name = f'{bid}-{pics}.jpg'
            pix.save(os.path.join(OUT, name), jpg_quality=78)
            rows_at.append((img['bbox'][1], dict(kind='img', file=name, page=pno)))
        rows_at.sort(key=lambda r: r[0])
        prev = None
        first = True
        for line in lines:
            while rows_at and rows_at[0][0] <= line['y0']:
                items.append(rows_at.pop(0)[1]); prev = None
            text = clean(line['raw'])
            kind = kind_of(line, text, style.get('chapter'))
            last = items[-1] if items else None
            same = False
            if prev is not None and last and 'raw' in last:
                gap = line['y0'] - prev['y1']
                heading = kind.startswith('h')
                if gap < 8 and abs(line['size'] - prev['size']) < 0.6:
                    same = (last['kind'] == kind and (heading or abs(line['x0'] - prev['x0']) < 14)) or (last['kind'] == 'li' and kind in ('p', 'quote') and line['x0'] > prev['x0'] - 2)
            elif first and last and 'raw' in last and last['kind'] == kind and kind in ('p', 'quote', 'li') and last['page'] == pno - 1:
                # a paragraph running over a page break
                same = not re.search(r'[.!?:”"’)]\s*$', last['raw']) and (text[0].islower() or last['x1'] > 300)
            # a zero-width space ends a line the author broke on purpose
            if same and last['raw'].rstrip(' ').endswith('\u200b') and not last['kind'].startswith('h'):
                same = False
            if same and style.get('verses') and re.match(r'\d+\s', text):
                same = False
            if same:
                last['raw'] = join(last['raw'], line['raw']); last['x1'] = line['x1']; last['page'] = pno
            else:
                items.append(dict(kind=kind, raw=line['raw'], x1=line['x1'], page=pno, start=pno))
            prev = line
            first = False
        items.extend(r[1] for r in rows_at)
    for it in items:
        if 'raw' in it:
            it['text'] = clean(it['raw'])
            if it['kind'] == 'li': it['text'] = re.sub(r'^[●•○▪]\s*', '', it['text'])

    # split into sections along the PDF's own outline
    cuts = {}
    outline = doc.get_toc() if style.get('outline', True) else []
    for level, name, page in outline:
        name = clean(name)
        if not name or level > 2 or page - 1 in skipped: continue
        want = norm(name)
        at = None
        for i, it in enumerate(items):
            if it.get('start', it['page']) < page - 1: continue
            if it.get('start', it['page']) > page: break
            have = norm(it.get('text', ''))
            if have and it['kind'].startswith('h') and (have.startswith(want[:40]) or want.startswith(have[:40])):
                at = i; break
        if at is None:
            at = next((i for i, it in enumerate(items) if it.get('start', it['page']) >= page - 1), None)
        if at is not None and at not in cuts:
            cuts[at] = (name, level)
    if not outline:
        cut_by_headings(items, cuts)
    cuts.setdefault(0, (title, 1))
    order = sorted(cuts)
    sections = []
    for n, i in enumerate(order):
        body = items[i:order[n + 1] if n + 1 < len(order) else len(items)]
        blocks = [['img', it['file']] if it['kind'] == 'img' else ['table', it['rows']] if it['kind'] == 'table' else [it['kind'], it['text']] for it in body]
        if blocks: sections.append(dict(title=cuts[i][0], level=cuts[i][1], blocks=blocks))

    # completeness: every letter and digit outside contents pages and page numbers must be present
    want = collections.Counter()
    for pno, page in enumerate(doc):
        if pno in skipped: continue
        lines, _ = page_lines(page, style.get('running_head', 0))
        for l in lines: want.update(c for c in norm(l['raw']))
    have = collections.Counter()
    for s in sections:
        for k, v in s['blocks']:
            if k == 'table': have.update(c for row in v for cell in row for c in norm(cell))
            elif k != 'img': have.update(c for c in norm(v))
    bulletless = sum((want - have).values()), sum((have - want).values())
    words = sum(len(v.split()) if isinstance(v, str) else sum(len(c.split()) for r in v for c in r) for s in sections for k, v in s['blocks'] if k != 'img')
    json.dump(dict(id=bid, title=title, sections=sections), open(os.path.join(OUT, f'{bid}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{bid:11} pages {doc.page_count:4} contents-pages {len(skipped):3} sections {len(sections):4} words {words:6} images {pics} missing {bulletless[0]} extra {bulletless[1]}')
    return dict(id=bid, title=title, words=words, sections=len(sections))


def main(folders, again):
    pdfs = [f for folder in folders for f in glob.glob(os.path.join(folder, '*.pdf'))]
    todo = []
    for bid, title, part in BOOKS:
        if not again and os.path.exists(os.path.join(OUT, f'{bid}.json')): continue
        found = [f for f in pdfs if re.search(part, os.path.basename(f))]
        if len(found) != 1: sys.exit(f'expected one PDF matching {part}, found {len(found)}')
        todo.append((found[0], bid, title))
    with concurrent.futures.ProcessPoolExecutor() as pool:
        for job in [pool.submit(convert, *t) for t in todo]: job.result()
    index = []
    for bid, title, _ in BOOKS:
        with open(os.path.join(OUT, f'{bid}.json')) as f: book = json.load(f)
        words = sum(len(v.split()) if isinstance(v, str) else sum(len(c.split()) for r in v for c in r)
                    for x in book['sections'] for k, v in x['blocks'] if k != 'img')
        index.append(dict(id=bid, title=title, words=words, sections=len(book['sections'])))
    with open(os.path.join(OUT, 'index.json'), 'w') as f: json.dump(index, f, ensure_ascii=False)


if __name__ == '__main__':
    folders = [a for a in sys.argv[1:] if a != '--all']
    if not folders: sys.exit(__doc__)
    main(folders, '--all' in sys.argv)
