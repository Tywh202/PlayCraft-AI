"""Read local course documents and deliver authored lessons to the native game engine."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from xml.etree import ElementTree
from pypdf import PdfReader
import local_course
from backend.material_processing import validate_office_archive

def _pages(path, suffix):
    if suffix == '.pdf':
        pdf = PdfReader(str(path), strict=False)
        page_count = len(pdf.pages)
    elif suffix == '.pptx':
        with path.open('rb') as data:
            validate_office_archive(data, suffix)
            with ZipFile(data) as doc:
                tree = ElementTree.fromstring(doc.read('ppt/presentation.xml'))
                page_count = len(tree.findall('./{*}sldIdLst/{*}sldId'))
    else:
        return None
    if page_count <= 80:
        return None
    return [1 + round(i * (page_count - 1) / 79) for i in range(80)]

def _read(data, name, lang):
    name = Path(str(name).replace('\\','/')).name
    suffix = Path(name).suffix.lower()
    if suffix not in {'.pdf','.docx','.pptx','.txt','.md','.markdown'}:
        raise ValueError('请选择文字 PDF、DOCX、PPTX、TXT 或 Markdown。' if lang=='zh' else 'Choose a searchable PDF, DOCX, PPTX, TXT or Markdown file.')
    if not 0 < len(data) <= 24*1024*1024:
        raise ValueError('单份资料最大为 24 MiB。' if lang=='zh' else 'Choose a file of up to 24 MiB.')
    with TemporaryDirectory() as temp:
        path = Path(temp)/('course'+suffix)
        path.write_bytes(data)
        material = local_course.read_browser_document(path,pages=_pages(path,suffix),figures=False)
    sections = []
    for block in material.blocks:
        text = block.text.strip()
        if len(text) < 5:
            continue
        # Anchors are local file/page/paragraph references, never model-invented.
        ref = f'{name} / {block.label}'
        for start in range(0,len(text),1080):
            fragment=text[start:start+1160].strip()
            if len(fragment)>4:
                sections.append({'ref':ref,'text':fragment})
    if not sections:
        raise ValueError('资料中没有可提取的正文，请使用带文字层的文件。' if lang=='zh' else 'Choose a file that contains selectable course text.')
    return {'name':name,'sections':sections,'sampled_pages':bool(suffix in {'.pdf','.pptx'} and len({s['ref'] for s in sections})>=80)}

async def handle(method,url,body,lang,content_type,delete_token):
    path=url.split('?',1)[0]
    if method=='POST' and path in {'/playcraft/read','/playcraft/lessons'}:
        try:
            if path=='/playcraft/read':
                result=_read(bytes(body.to_py()) if hasattr(body,'to_py') else bytes(body),content_type,lang)
            else:
                from rpg_course import handle_course
                payload=json.loads(body)
                result=await handle_course(payload)
            return json.dumps({'status':200,'data':result},ensure_ascii=False)
        except Exception as exc:
            # Rendering only a short course validation error keeps file contents out of logs.
            from fastapi import HTTPException
            detail=exc.detail if isinstance(exc,HTTPException) and isinstance(exc.detail,str) else str(exc) if isinstance(exc,ValueError) else ''
            if not detail:
                detail='课程处理失败，请检查文件或换一份含正文的资料。' if lang=='zh' else 'The course could not be processed. Try a file with readable course content.'
            return json.dumps({'status':422,'data':{'message':detail[:240]}},ensure_ascii=False)
    return await local_course.handle(method,url,body,lang,content_type,delete_token)
