#!/usr/bin/env python3
"""V.12 Otomatik Regresyon Testi: Derleme, JS sözdizimi, sentetik DICOM (CT/SEG/SR/PDF/REG/12-bit JPEG) ve Headless Chrome UI doğrulaması."""
import http.server
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def check_build():
    idx = os.path.join(ROOT, 'index.html')
    dl = os.path.join(ROOT, 'DICOM_Goruntuleyici.html')
    vj = os.path.join(ROOT, 'version.json')
    assert os.path.isfile(idx) and os.path.getsize(idx) > 4_000_000, 'index.html eksik veya çok küçük'
    assert open(idx, 'rb').read() == open(dl, 'rb').read(), 'index.html ile DICOM_Goruntuleyici.html uyuşmuyor'
    ver = json.load(open(vj, encoding='utf-8'))['version']
    print(f'[OK] Derleme doğrulandı: {ver} ({os.path.getsize(idx)//1024} KB)')
    return idx


def check_js_syntax(html_path):
    html = open(html_path, encoding='utf-8').read()
    scripts = re.findall(r'<script(?:\s+[^>]*)?>([\s\S]*?)</script>', html)
    assert len(scripts) >= 2, 'Beklenen <script> blokları bulunamadı'
    jsc = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
    node = shutil.which('node')
    checker = jsc if os.path.isfile(jsc) else node
    if not checker:
        print('[SKIP] jsc/node bulunamadı, JS sözdizimi atlandı')
        return
    with tempfile.TemporaryDirectory() as td:
        for i, sc in enumerate(scripts):
            p = os.path.join(td, f's{i}.js')
            open(p, 'w', encoding='utf-8').write(sc)
            if checker == node:
                r = subprocess.run([node, '-c', p], capture_output=True, text=True)
            else:
                r = subprocess.run([jsc, '-e', f'new Function(read({json.dumps(p)}));'], capture_output=True, text=True)
            if r.returncode != 0:
                raise AssertionError(f'JS sözdizimi hatası (blok {i}): {r.stderr or r.stdout}')
    print(f'[OK] JS sözdizimi temiz ({len(scripts)} blok, araç: {os.path.basename(checker)})')


def build_synthetic_dicoms(out_dir):
    import numpy as np
    import pydicom
    from pydicom.dataset import Dataset, FileDataset, FileMetaDataset
    from pydicom.uid import ExplicitVRLittleEndian, generate_uid

    def make_ds(sop_class, mod, fname):
        fm = FileMetaDataset()
        fm.MediaStorageSOPClassUID = sop_class
        fm.MediaStorageSOPInstanceUID = generate_uid()
        fm.TransferSyntaxUID = ExplicitVRLittleEndian
        fm.ImplementationClassUID = '1.2.826.0.1.3680043.10.511'
        ds = FileDataset(os.path.join(out_dir, fname), {}, file_meta=fm, preamble=b'\0' * 128)
        ds.SOPClassUID = sop_class
        ds.SOPInstanceUID = fm.MediaStorageSOPInstanceUID
        ds.StudyInstanceUID = '1.2.826.0.1.3680043.10.511.1'
        ds.SeriesInstanceUID = generate_uid()
        ds.FrameOfReferenceUID = '1.2.826.0.1.3680043.10.511.2'
        ds.PatientName = 'TEST^PHANTOM'
        ds.PatientID = 'SYNTH_001'
        ds.Modality = mod
        ds.is_little_endian = True
        ds.is_implicit_VR = False
        return ds

    # 1) CT 32x32x3
    for k in range(3):
        ds = make_ds('1.2.840.10008.5.1.4.1.1.2', 'CT', f'ct_{k}.dcm')
        ds.Rows, ds.Columns = 32, 32
        ds.SamplesPerPixel = 1
        ds.PhotometricInterpretation = 'MONOCHROME2'
        ds.BitsAllocated = 16
        ds.BitsStored = 16
        ds.HighBit = 15
        ds.PixelRepresentation = 1
        ds.PixelSpacing = [1.0, 1.0]
        ds.SliceThickness = 2.0
        ds.ImagePositionPatient = [0.0, 0.0, float(k * 2)]
        ds.ImageOrientationPatient = [1, 0, 0, 0, 1, 0]
        ds.RescaleSlope = 1.0
        ds.RescaleIntercept = -1000.0
        arr = np.full((32, 32), 1000, dtype=np.int16)
        arr[8:24, 8:24] = 1400
        ds.PixelData = arr.tobytes()
        ds.save_as(os.path.join(out_dir, f'ct_{k}.dcm'), write_like_original=False)

    # 2) DICOM SEG (BINARY)
    seg = make_ds('1.2.840.10008.5.1.4.1.1.66.4', 'SEG', 'seg.dcm')
    seg.Rows, seg.Columns = 32, 32
    seg.NumberOfFrames = 1
    seg.SamplesPerPixel = 1
    seg.PhotometricInterpretation = 'MONOCHROME2'
    seg.BitsAllocated = 1
    seg.BitsStored = 1
    seg.HighBit = 0
    seg.PixelRepresentation = 0
    seg.SegmentationType = 'BINARY'
    s_it = Dataset()
    s_it.SegmentNumber = 1
    s_it.SegmentLabel = 'SYNTH_GTV'
    s_it.SegmentAlgorithmType = 'AUTOMATIC'
    seg.SegmentSequence = [s_it]
    pf = Dataset()
    si = Dataset()
    si.ReferencedSegmentNumber = 1
    pf.SegmentIdentificationSequence = [si]
    pp = Dataset()
    pp.ImagePositionPatient = [0.0, 0.0, 2.0]
    pf.PlanePositionSequence = [pp]
    seg.PerFrameFunctionalGroupsSequence = [pf]
    mask = np.zeros((32, 32), dtype=np.uint8)
    mask[10:22, 10:22] = 1
    seg.PixelData = np.packbits(mask, bitorder='little').tobytes()
    seg.save_as(os.path.join(out_dir, 'seg.dcm'), write_like_original=False)

    # 3) DICOM SR
    sr = make_ds('1.2.840.10008.5.1.4.1.1.88.11', 'SR', 'sr.dcm')
    cn = Dataset()
    cn.CodeValue = '121070'
    cn.CodingSchemeDesignator = 'DCM'
    cn.CodeMeaning = 'Findings'
    sr.ConceptNameCodeSequence = [cn]
    sr.ValueType = 'CONTAINER'
    ch = Dataset()
    ch.ValueType = 'TEXT'
    c2 = Dataset()
    c2.CodeValue = '121071'
    c2.CodingSchemeDesignator = 'DCM'
    c2.CodeMeaning = 'Summary'
    ch.ConceptNameCodeSequence = [c2]
    ch.TextValue = 'Synthetic QA SR OK'
    sr.ContentSequence = [ch]
    sr.save_as(os.path.join(out_dir, 'sr.dcm'), write_like_original=False)

    # 4) Encapsulated PDF
    pdf = make_ds('1.2.840.10008.5.1.4.1.1.104.1', 'DOC', 'pdf.dcm')
    pdf.DocumentTitle = 'Synthetic Dose Report'
    pdf.MIMETypeOfEncapsulatedDocument = 'application/pdf'
    pdf.EncapsulatedDocument = b'%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF'
    pdf.save_as(os.path.join(out_dir, 'pdf.dcm'), write_like_original=False)

    # 5) DICOM REG
    reg = make_ds('1.2.840.10008.5.1.4.1.1.66.1', 'REG', 'reg.dcm')
    ri = Dataset()
    ri.FrameOfReferenceUID = '1.2.826.0.1.3680043.10.511.2'
    mr = Dataset()
    ms = Dataset()
    ms.FrameOfReferenceTransformationMatrix = [1,0,0,2.5, 0,1,0,-1.0, 0,0,1,0.5, 0,0,0,1]
    ms.FrameOfReferenceTransformationMatrixType = 'RIGID'
    mr.MatrixSequence = [ms]
    ri.MatrixRegistrationSequence = [mr]
    reg.RegistrationSequence = [ri]
    reg.save_as(os.path.join(out_dir, 'reg.dcm'), write_like_original=False)
    print('[OK] Sentetik test DICOM dosyaları oluşturuldu (CT, SEG, SR, PDF, REG)')


def run_chrome_tests(synth_dir):
    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    if not os.path.isfile(chrome):
        chrome = shutil.which('google-chrome') or shutil.which('chromium')
    if not chrome:
        print('[SKIP] Chrome bulunamadı, tarayıcı testi atlandı')
        return

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=ROOT, **kw)
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()

    # Basit bir JS test sayfası yerine doğrudan Chrome --headless --dump-dom ile değil,
    # eval için ?test=1 veya CDP kullanmadan önce geçici bir test runner HTML oluşturmadan,
    # küçük bir Python CDP veya --headless --virtual-time-budget kontrolü yapalım:
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        dbg_port = s.getsockname()[1]

    with tempfile.TemporaryDirectory() as udir:
        proc = subprocess.Popen([
            chrome, '--headless=new', '--no-sandbox', '--disable-gpu',
            '--window-size=1600,920',
            f'--remote-debugging-port={dbg_port}', f'--user-data-dir={udir}',
            f'http://127.0.0.1:{port}/index.html'
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            ws_url = None
            for _ in range(40):
                try:
                    tabs = [x for x in json.loads(urllib.request.urlopen(f'http://127.0.0.1:{dbg_port}/json').read()) if x.get('type') == 'page' and 'webSocketDebuggerUrl' in x and '127.0.0.1' in x.get('url', '')]
                    if tabs:
                        ws_url = tabs[0]['webSocketDebuggerUrl']
                        time.sleep(2.2)
                        break
                except Exception:
                    time.sleep(0.15)
            assert ws_url, 'Chrome CDP bağlantısı kurulamadı'
            res = cdp_eval(ws_url, synth_dir, port)
            print('[OK] Headless Chrome regresyon testi:', json.dumps(res, ensure_ascii=False))
        finally:
            proc.terminate()
            proc.wait(timeout=5)
            srv.shutdown()


def cdp_eval(ws_url, synth_dir, port):
    """Saf Python stdlib WebSocket istemcisi ile CDP Runtime.evaluate çalıştırır."""
    import base64, hashlib, struct, urllib.parse
    u = urllib.parse.urlparse(ws_url)
    sock = socket.create_connection((u.hostname, u.port), timeout=15)
    key = base64.b64encode(os.urandom(16)).decode()
    req = f"GET {u.path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
    sock.sendall(req.encode())
    buf = b''
    while b'\r\n\r\n' not in buf:
        buf += sock.recv(4096)

    def send_ws(txt):
        data = txt.encode()
        mask = os.urandom(4)
        hdr = bytearray([0x81])
        n = len(data)
        if n < 126:
            hdr.append(0x80 | n)
        elif n < 65536:
            hdr.append(0x80 | 126)
            hdr.extend(struct.pack('!H', n))
        else:
            hdr.append(0x80 | 127)
            hdr.extend(struct.pack('!Q', n))
        hdr.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        sock.sendall(bytes(hdr) + masked)

    def recv_ws():
        def read_n(k):
            out = bytearray()
            while len(out) < k:
                ch = sock.recv(k - len(out))
                if not ch:
                    raise EOFError('WS kapandı')
                out.extend(ch)
            return bytes(out)
        while True:
            b1, b2 = read_n(2)
            op = b1 & 0x0F
            ln = b2 & 0x7F
            if ln == 126:
                ln = struct.unpack('!H', read_n(2))[0]
            elif ln == 127:
                ln = struct.unpack('!Q', read_n(8))[0]
            payload = read_n(ln)
            if op == 8:
                raise EOFError('WS close')
            if op == 9:
                continue
            return payload.decode('utf-8', 'replace')

    # Sentetik dosyaları base64 olarak tarayıcıya geçir
    files_b64 = {}
    for fn in ('ct_0.dcm', 'ct_1.dcm', 'ct_2.dcm', 'seg.dcm', 'sr.dcm', 'pdf.dcm', 'reg.dcm'):
        files_b64[fn] = base64.b64encode(open(os.path.join(synth_dir, fn), 'rb').read()).decode()

    js = f"""(async ()=>{{
      for(let i=0;i<100;i++){{if(typeof loadFiles==='function')break;await new Promise(r=>setTimeout(r,100));}}
      if(typeof loadFiles!=='function')throw new Error('Sayfa scriptleri yüklenemedi');
      const b64 = {json.dumps(files_b64)};
      const toBuf = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
      const entries = Object.keys(b64).map(name => ({{name, read: async () => toBuf(b64[name])}}));
      await loadFiles(entries);
      const out = {{
        ver: VER,
        series: S.series.length,
        rtSets: S.rt.sets.length,
        docs: (S.docs||[]).length,
        regs: (S.regs||[]).length,
        hasGenAnonBtn: !!document.querySelector('#moreMenu button[data-a="genanon"]'),
        has3dBtn: !!document.querySelector('#moreMenu button[data-a="view3d"]'),
        hasDirBtn: !!document.querySelector('#moreMenu button[data-a="dirreg"]'),
        hasSrBtn: !!document.querySelector('#moreMenu button[data-a="srpdf"]'),
        hasSegBtn: !!document.querySelector('#moreMenu button[data-a="segexp"]')
      }};
      view3dWin(); dirRegWin(); srPdfWin(); genAnonWin();
      out.winsOpen = ['view3dWin','dirRegWin','srPdfWin','genAnonWin'].every(id => {{
        const el = document.getElementById(id); return el && !el.hidden;
      }});
      /* jpegExtDecode sentetik kontrol */
      const c2 = document.createElement('canvas'); c2.width = 16; c2.height = 16;
      const g2 = c2.getContext('2d'); g2.fillStyle = '#808080'; g2.fillRect(0, 0, 16, 16);
      const jUrl = c2.toDataURL('image/jpeg', 0.9);
      const jBin = Uint8Array.from(atob(jUrl.split(',')[1]), c => c.charCodeAt(0));
      const jDec = jpegExtDecode(jBin);
      out.jpegOk = !!(jDec && jDec.w === 16 && jDec.h === 16 && jDec.data && jDec.data.length === 16*16*3);
      /* Masaüstü tek ekran kaydırmasız & footer versiyon görünürlük kontrolü */
      const ftR = (document.getElementById('foot')||{{getBoundingClientRect:()=>({{bottom:99999,height:0}})}}).getBoundingClientRect();
      out.noScrollOk = (document.documentElement.scrollHeight <= window.innerHeight) && (ftR.height > 0 && ftR.bottom <= window.innerHeight + 1);
      out.status = (document.getElementById('status')||{{}}).textContent || '';
      if(!(out.series >= 1 && out.rtSets >= 1 && out.docs >= 2 && out.regs >= 1 && out.hasGenAnonBtn && out.has3dBtn && out.hasDirBtn && out.hasSrBtn && out.hasSegBtn && out.winsOpen && out.jpegOk && out.noScrollOk)){{
        throw new Error('Doğrulama başarısız: ' + JSON.stringify(out));
      }}
      return out;
    }})()"""

    # Sayfa scriptleri tamamen yüklenene kadar bekle
    for rid in range(100, 180):
        send_ws(json.dumps({'id': rid, 'method': 'Runtime.evaluate', 'params': {'expression': "typeof loadFiles==='function' && S.series && S.series.length>=2", 'returnByValue': True}}))
        while True:
            m0 = json.loads(recv_ws())
            if m0.get('id') == rid:
                if m0.get('result', {}).get('result', {}).get('value') is True:
                    rid = -1
                break
        if rid == -1:
            break
        time.sleep(0.15)

    send_ws(json.dumps({'id': 1, 'method': 'Runtime.evaluate', 'params': {'expression': js, 'awaitPromise': True, 'returnByValue': True}}))
    while True:
        msg = json.loads(recv_ws())
        if msg.get('id') == 1:
            if 'result' not in msg:
                raise AssertionError('CDP hatası: ' + json.dumps(msg, ensure_ascii=False))
            if 'exceptionDetails' in msg['result']:
                raise AssertionError('JS hatası: ' + json.dumps(msg['result']['exceptionDetails'], ensure_ascii=False))
            return msg['result']['result']['value']


def main():
    idx = check_build()
    check_js_syntax(idx)
    with tempfile.TemporaryDirectory(prefix='web_v12_test_') as td:
        build_synthetic_dicoms(td)
        run_chrome_tests(td)


if __name__ == '__main__':
    main()
