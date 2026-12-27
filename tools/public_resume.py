from pathlib import Path
import re
import fitz

Path('public').mkdir(exist_ok=True)
doc = fitz.open('NitinResume.pdf')
for page in doc:
    for x0, y0, x1, y1, word, *_ in page.get_text('words'):
        if word.startswith('github.com/nitintu/') or word == 'GitHub:' or (
            page.number == 0 and 84 < y0 < 90 and x1 < 237
        ):
            page.add_redact_annot((x0, y0+2, x1, y1-2), fill=False)
    page.apply_redactions()
doc.set_metadata({})
doc.del_xml_metadata()
doc.save('public/NitinResume.pdf', garbage=4, deflate=True, clean=True)
result = fitz.open('public/NitinResume.pdf')
content = ' '.join(page.get_text() for page in result)
assert not re.search(r'\d{10}', content) and 'nitintharayil2000@gmail.com' in content
assert 'github.com/nitintu/' not in content and 'GitHub:' not in content
print('Public resume checked')

