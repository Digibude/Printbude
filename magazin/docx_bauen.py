"""manuskript.md -> Word. Aufruf: python3 docx_bauen.py Ziel.docx"""
import subprocess,sys,docx
from docx.shared import Mm,RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
f=sys.argv[1]
subprocess.run(['pandoc','-f','markdown+hard_line_breaks','manuskript.md','-o',f],check=True)
d=docx.Document(f)
for s in d.styles:
    if s.type==1:
        s.font.name='Arial'
        rf=s.element.get_or_add_rPr().find(qn('w:rFonts'))
        for a in list(rf.attrib):
            if 'heme' in a: del rf.attrib[a]
        s.font.color.rgb=RGBColor(0x11,0x11,0x11)
        if s.name.lower()=='heading 1': s.paragraph_format.page_break_before=True
for t in d.tables:
    b=OxmlElement('w:tblBorders')
    for e in('top','left','bottom','right','insideH','insideV'):
        x=OxmlElement('w:'+e);x.set(qn('w:val'),'single');x.set(qn('w:sz'),'4');x.set(qn('w:color'),'AAAAAA');b.append(x)
    p=t._tbl.tblPr;l=p.find(qn('w:tblLayout'))
    l.addprevious(b) if l is not None else p.append(b)
for s in d.sections:
    s.page_width=Mm(210);s.page_height=Mm(297);s.left_margin=s.right_margin=Mm(24);s.top_margin=s.bottom_margin=Mm(20)
d.save(f)
