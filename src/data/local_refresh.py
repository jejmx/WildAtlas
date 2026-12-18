"""A fixed-account, loopback-only refresh button for the local HTML file."""
import hashlib, json, os, secrets, subprocess, sys, threading, time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen

def config(out, profile, multi):
    key=profile+('-multi' if multi else '')
    file=out/'data'/('button-'+key+'.key')
    if not file.exists():
        try:
            with file.open('x',encoding='ascii') as f:
                f.write(secrets.token_hex(32))
        except FileExistsError:
            pass
    token=file.read_text('ascii').strip()
    if len(token)!=64:raise ValueError('Invalid button key')
    port=20000+int(hashlib.sha256(token.encode()).hexdigest()[:8],16)%25000
    return dict(url=f'http://127.0.0.1:{port}',token=token)

def launch(out,root,multi,conf):
    def available():
        try:
            req=Request(conf['url']+'/ping',data=b'',headers={'Origin':'null','X-Atlas':conf['token']})
            with urlopen(req,timeout=1) as response:return response.read()==b'ready'
        except OSError:return False
    if available():return
    exe=Path(sys.executable)
    if exe.with_name('pythonw.exe').exists():exe=exe.with_name('pythonw.exe')
    child=subprocess.Popen([str(exe),'-B',str(Path(__file__).resolve()),str(root.resolve()),str(int(multi))],
        cwd=out,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,
        creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    for _ in range(40):
        if available():return
        if child.poll() is not None:break
        time.sleep(.1)
    raise RuntimeError('Local refresh unavailable. Check the local port or restart the atlas.')

def run(root,multi):
    out=Path(__file__).resolve().parents[1]
    profile=hashlib.sha256(root.name.encode()).hexdigest()[:12]
    conf=config(out,profile,multi)
    host=conf['url'].split('//')[1]
    lock=threading.Lock()
    last=time.monotonic()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def setup(self):
            super().setup()
            self.connection.settimeout(6)
        def allowed(self):
            return (self.headers.get('Host')==host and self.headers.get('Origin')=='null'
                    and self.path in ('/ping','/refresh'))
        def reply(self,status,body=b''):
            self.send_response(status)
            self.send_header('Access-Control-Allow-Origin','null')
            self.send_header('Access-Control-Allow-Headers','X-Atlas')
            self.send_header('Access-Control-Allow-Methods','POST')
            self.send_header('Access-Control-Allow-Private-Network','true')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        def do_OPTIONS(self):
            if self.allowed():self.reply(204)
            else:self.send_error(403)
        def do_POST(self):
            nonlocal last
            if not self.allowed() or not secrets.compare_digest(self.headers.get('X-Atlas',''),conf['token']):
                self.send_error(403);return
            last=time.monotonic()
            if self.path=='/ping':self.reply(200,b'ready');return
            if not lock.acquire(False):self.reply(409);return
            try:
                exe=Path(sys.executable).with_name('python.exe')
                args=[str(exe if exe.exists() else sys.executable),'-B','-X','utf8',str(out/'refresh.py'),str(root)]
                if multi:args.append('--multi')
                proc=subprocess.run(args,cwd=out,timeout=150,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0),
                    stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                self.reply(500 if proc.returncode else 200,b'done')
            except (OSError,subprocess.TimeoutExpired):self.reply(500)
            finally:
                last=time.monotonic()
                lock.release()
    with ThreadingHTTPServer(('127.0.0.1',int(host.split(':')[1])),Handler) as server:
        server.timeout=3
        while lock.locked() or time.monotonic()-last<1800:
            server.handle_request()

if __name__=='__main__':run(Path(sys.argv[1]),bool(int(sys.argv[2])))
