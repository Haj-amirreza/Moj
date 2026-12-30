"""Loopback-only static server for the extracted MOJ offline ZIP."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import argparse,functools,os,re,sys,threading,webbrowser
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        self._range=None
        r=self.headers.get('Range')
        if not r:return super().send_head()
        path=self.translate_path(self.path)
        if not os.path.isfile(path):return super().send_head()
        f=open(path,'rb');size=os.fstat(f.fileno()).st_size
        m=re.fullmatch(r'bytes=(\d*)-(\d*)',r)
        if not m or not(m.group(1) or m.group(2)):
            f.close();self.send_error(416);return None
        a,b=m.groups();start=int(a) if a else max(0,size-int(b));end=min(size-1,int(b)) if a and b else size-1
        if start>=size or start>end:
            f.close();self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.end_headers();return None
        self._range=(start,end);self.send_response(206)
        self.send_header('Content-Type',self.guess_type(path));self.send_header('Content-Length',str(end-start+1))
        self.send_header('Content-Range',f'bytes {start}-{end}/{size}');self.send_header('Accept-Ranges','bytes');self.end_headers();f.seek(start);return f
    def copyfile(self,source,outputfile):
        if self._range is None:return super().copyfile(source,outputfile)
        left=self._range[1]-self._range[0]+1
        while left:
            buf=source.read(min(left,65536))
            if not buf:return
            outputfile.write(buf);left-=len(buf)
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--port',type=int,default=8765);ap.add_argument('--no-browser',action='store_true');args=ap.parse_args()
    directory=Path(__file__).resolve().parent/'site'
    if not (directory/'index.html').is_file():sys.exit('Extract the complete ZIP first.')
    h=functools.partial(Handler,directory=str(directory))
    with ThreadingHTTPServer(('127.0.0.1',args.port),h) as server:
        url=f'http://127.0.0.1:{server.server_port}/'
        print('MOJ Offline: '+url,flush=True)
        if not args.no_browser:threading.Timer(.5,lambda:webbrowser.open(url)).start()
        try:server.serve_forever()
        except KeyboardInterrupt:pass
