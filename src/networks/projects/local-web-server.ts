import { cite } from '@/content/sources'
import type { NetworkProject } from '../types'
import { need, shell, source, test } from '@/systems/projects/write'

export default {
  id: 'local-web-server',
  objective: 'Write a web server for one folder with nothing but a socket, so that a real browser shows your page and a wrong request gets a proper refusal.',
  prerequisites: [need('HTTP and the web', '/learn/http-and-the-web'), need('TCP in depth', '/learn/tcp-in-depth'), need('Send HTTP requests', '/lab/internet/http-requests'), need('Processes and threads', '/learn/processes-and-threads')],
  setup: ['Python 3 and a browser.', 'An empty folder with `web_server.py` and `try_server.py`, and in it a folder `site` with `index.html` and `style.css`.', 'Two terminals.'],
  safety: 'The server listens on 127.0.0.1, so only your own computer reaches it. Leave it that way. It is written to be understood, not to face strangers.',
  requirements: ['It answers GET and HEAD, and says so when somebody asks for something else.', 'Several requests can use one connection.', 'No path leads out of the folder `site`, however it is written.', 'A request that is too long, incomplete or meaningless gets a status code and does not stop the server.', 'One slow visitor does not keep the others waiting.'],
  architecture: {
    label: 'Browser and test program connect to one waiting socket. Each connection gets a thread, which reads requests and files.',
    nodes: { browser: ['Browser', 0, 0, 'machines'], tester: ['try_server.py', 0, 1, 'code'], listen: ['Socket 127.0.0.1:8080', 1, 0, 'connection'], thread: ['One thread for each connection', 2, 0, 'code'], files: ['Folder site', 3, 0, 'logic'] },
    links: ['browser<>listen', 'tester<>listen', 'listen>thread', 'files>thread'],
  },
  steps: [
    { title: 'Put a page into the folder', text: 'A page and a style sheet are enough. The browser will ask for the second file by itself, once it has read the first.', code: source('site/index.html', `<!doctype html>
<html lang="en">
<title>My server</title>
<link rel="stylesheet" href="style.css">
<h1>Hello from my own server</h1>`, [['href="style.css"', 'Put one line into `site/style.css`, for example `h1 { color: teal }`.']], 'html') },
    { title: 'Write the server', text: 'Three jobs, three functions: read a request, find the file, send the answer. The rest is about what happens when something is wrong.', code: source('web_server.py', `"""A small web server for one folder. Run it, then open http://127.0.0.1:8080/"""
import mimetypes
import pathlib
import socket
import threading
import urllib.parse
from email.utils import formatdate

ROOT = pathlib.Path("site").resolve()
WORDS = {200: "OK", 400: "Bad Request", 404: "Not Found", 405: "Method Not Allowed",
         431: "Request Header Fields Too Large", 505: "HTTP Version Not Supported"}


class Bad(Exception):
    """Carries the status code that the client will see."""


def read_request(pipe):
    """The request line and the headers, or None when the client has gone."""
    lines, size = [], 0
    while True:
        line = pipe.readline(8193)
        size += len(line)
        if not line:
            return None
        if size > 8192:
            raise Bad(431)
        if line in (b"\\r\\n", b"\\n"):
            if lines:
                break
            continue                          # empty lines before a request are allowed
        lines.append(line.decode("latin-1").rstrip("\\r\\n"))
    try:
        method, target, version = lines[0].split(" ")
        headers = {}
        for line in lines[1:]:
            name, colon, value = line.partition(":")
            if not colon or not name or name != name.strip():
                raise ValueError
            headers[name.lower()] = value.strip()
    except ValueError:
        raise Bad(400) from None
    if version not in ("HTTP/1.0", "HTTP/1.1"):
        raise Bad(505)
    if version == "HTTP/1.1" and "host" not in headers:
        raise Bad(400)
    return method, target, version, headers


def find(target):
    """The file for a path, and never one outside the folder."""
    path = urllib.parse.unquote(target.split("?")[0]).lstrip("/")
    try:
        file = (ROOT / path).resolve()
        if file.is_dir():
            file = file / "index.html"
        if file.is_relative_to(ROOT) and file.is_file():
            return file
    except (OSError, ValueError):
        pass
    raise Bad(404)


def answer(sock, code, body, kind="text/plain; charset=utf-8", stay=False, send_body=True):
    head = [f"HTTP/1.1 {code} {WORDS[code]}", f"Date: {formatdate(usegmt=True)}", f"Content-Type: {kind}",
            f"Content-Length: {len(body)}", f"Connection: {'keep-alive' if stay else 'close'}"]
    if code == 405:
        head.append("Allow: GET, HEAD")
    sock.sendall("\\r\\n".join(head).encode("latin-1") + b"\\r\\n\\r\\n" + (body if send_body else b""))


def serve(sock, who):
    sock.settimeout(10)                       # nobody may keep a thread for ever
    with sock, sock.makefile("rb") as pipe:
        try:
            stay = True
            while stay:
                try:
                    request = read_request(pipe)
                    if not request:
                        return
                    method, target, version, headers = request
                    if method not in ("GET", "HEAD"):
                        raise Bad(405)
                    file = find(target)
                except Bad as fault:
                    code = fault.args[0]
                    answer(sock, code, f"{code} {WORDS[code]}\\n".encode())
                    print(who[1], code)
                    return
                stay = version == "HTTP/1.1" and headers.get("connection", "").lower() != "close"
                kind = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
                answer(sock, 200, file.read_bytes(), kind, stay, method == "GET")
                print(who[1], method, target, 200)
        except (TimeoutError, ConnectionError):
            pass


if __name__ == "__main__":
    with socket.create_server(("127.0.0.1", 8080)) as listener:
        print("http://127.0.0.1:8080/   Stop with Ctrl+C.")
        while True:
            sock, who = listener.accept()
            threading.Thread(target=serve, args=(sock, who), daemon=True).start()`, [
      ['class Bad(Exception)', 'Every refusal takes the same way out, with the status code inside.'],
      ['line = pipe.readline(8193)', 'TCP delivers a stream of bytes without borders. The lines are found here, and there is a limit for how long they may be.'],
      ['if line in (b"\\r\\n", b"\\n")', 'An empty line ends the headers.'],
      ['name != name.strip()', 'A space before the colon is forbidden. Servers that disagreed about such details have been tricked with it.'],
      ['"host" not in headers', 'HTTP/1.1 demands this header, because many sites can share one address.'],
      ['urllib.parse.unquote', 'Turns `%20` back into a space. It has to happen before the path is checked, and only once.'],
      ['file.is_relative_to(ROOT)', 'The path is made complete first and compared afterwards. `..` has no effect then.'],
      ['f"Content-Length: {len(body)}"', 'Tells the browser where the answer ends, so that the connection can stay open.'],
      ['sock.settimeout(10)', 'A visitor who connects and says nothing is sent away after ten seconds.'],
      ['threading.Thread(target=serve', 'Each connection gets a thread of its own.'],
    ]) },
    { title: 'Write the tests', text: 'A browser never sends nonsense, so it cannot test the refusals. This program can. It speaks to your own server on your own computer, and to nothing else.', code: source('try_server.py', `"""Tests our own server, on this computer, with raw lines and with a real HTTP client."""
import http.client
import socket


def raw(text):
    with socket.create_connection(("127.0.0.1", 8080), timeout=5) as sock:
        sock.sendall(text.replace("\\n", "\\r\\n").encode())
        sock.shutdown(socket.SHUT_WR)
        return b"".join(iter(lambda: sock.recv(4096), b"")).split(b"\\r\\n")[0].decode()


for name, text in [
    ("a page", "GET / HTTP/1.1\\nHost: here\\n\\n"),
    ("only the head", "HEAD / HTTP/1.1\\nHost: here\\n\\n"),
    ("not there", "GET /nothing.html HTTP/1.1\\nHost: here\\n\\n"),
    ("outside the folder", "GET /../web_server.py HTTP/1.1\\nHost: here\\n\\n"),
    ("no host", "GET / HTTP/1.1\\n\\n"),
    ("a method we lack", "DELETE / HTTP/1.1\\nHost: here\\n\\n"),
    ("nonsense", "good morning\\n\\n"),
]:
    print(f"{name:20} {raw(text)}")

link = http.client.HTTPConnection("127.0.0.1", 8080, timeout=5)
for path in ("/", "/style.css", "/"):
    link.request("GET", path)
    reply = link.getresponse()
    print(reply.status, reply.getheader("Content-Type"), len(reply.read()), "bytes, from port", link.sock.getsockname()[1])`, [
      ['text.replace("\\n", "\\r\\n")', 'HTTP ends its lines with two characters.'],
      ['sock.shutdown(socket.SHUT_WR)', 'Says: I have finished asking. The server then closes after its answer.'],
      ['"GET /../web_server.py', 'The oldest mistake of web servers. It has to end with “not found”.'],
      ['link.sock.getsockname()[1]', 'The port on our side. If it stays the same, all three requests used one connection.'],
    ]) },
    { title: 'Run both', text: 'Start the server in one terminal, the tests in the other. The numbers of the ports will differ.', code: shell('Two terminals', 'python web_server.py\npython try_server.py'), output: `a page               HTTP/1.1 200 OK
only the head        HTTP/1.1 200 OK
not there            HTTP/1.1 404 Not Found
outside the folder   HTTP/1.1 404 Not Found
no host              HTTP/1.1 400 Bad Request
a method we lack     HTTP/1.1 405 Method Not Allowed
nonsense             HTTP/1.1 400 Bad Request
200 text/html 133 bytes, from port 63424
200 text/css 19 bytes, from port 63424
200 text/html 133 bytes, from port 63424` },
    { title: 'Look with other eyes', text: 'Open `http://127.0.0.1:8080/` in the browser, and then ask with `curl`, which shows the lines of the answer.', code: shell('curl', 'curl -i http://127.0.0.1:8080/', [['-i', 'Shows the headers too. In Windows PowerShell write `curl.exe`, because `curl` is another command there.']]), output: `HTTP/1.1 200 OK
Date: Fri, 25 Dec 2026 15:40:48 GMT
Content-Type: text/html
Content-Length: 133
Connection: keep-alive

<!doctype html>
...` },
    { title: 'Read what the server wrote', text: 'It prints one line for each request, with the port of the visitor. How many connections does your browser open for one page? It probably also asks for `/favicon.ico`, which you never mentioned.' },
  ],
  explanation: [
    'A web server is a program that waits for connections, reads a few lines of text and answers with a few lines and a file. Everything else is care.',
    'The difficult part is not the good request. It is to decide, for every other one, who made the mistake: codes that begin with 4 say “you”, codes that begin with 5 say “I”.',
    '`Content-Length` looks like a detail and decides a lot. Without it the browser would only know that the answer is complete when the connection closes, and each file would need a new handshake.',
  ],
  tests: [test('Run `try_server.py`.', 'The ten lines shown above, with the same port in the last three.'), test('Ask for `/%2e%2e/web_server.py`, with `curl --path-as-is`.', '404. The disguise makes no difference.'), test('Send a header of 9,000 letters.', '431, and the connection closes.'), test('Connect, send nothing, and open the page in the browser meanwhile.', 'The page appears at once. The silent connection is closed after ten seconds.'), test('Rename `index.html` and reload.', '404 with a short text.')],
  result: 'A web server of about 105 lines that a browser accepts, and a set of tests that shows how it says no.',
  real: ['Real servers such as nginx handle thousands of connections in a few processes, without a thread for each.', 'They speak TLS, HTTP/2 and HTTP/3, compress, answer “not changed” to a browser that has a copy, and send parts of a file.', 'In front of a program that builds pages there is usually a reverse proxy, which takes over exactly the careful part that you wrote here.', 'Python brings a server of its own, `http.server`. Its documentation says that it is not meant for real use, either.'],
  checked: 'Run with Python 3.12 on Windows 11, on 127.0.0.1. The outputs are the real ones, from `try_server.py` and from `curl`. The disguised path and the header of 9,000 letters were tried too. It was not tested with many visitors at once.',
  improvements: ['Send `Last-Modified`, and answer 304 if the browser already has this version.', 'Limit the number of threads. What should visitor 101 be told?', 'Give out the same page over HTTP/1.0, and explain why the connection closes.', 'Go on with three of these servers and one balancer in the project “Three servers behind one address”.'],
  references: [cite('http11', 'The format of requests, the empty line, connections that stay open.'), cite('httpSemantics', 'Methods, status codes, and the meaning of the headers.'), cite('nginx', 'How a real server is told what to do.')],
} satisfies NetworkProject
