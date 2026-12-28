import { cite } from '@/content/sources'
import { protocol } from './write'

export default [
  protocol('http', [
    'The browser opens a connection, for HTTPS with TLS.',
    'It sends a request: a method, a path, and headers that say what it can read and what it already has.',
    'The server answers with three digits, headers, and usually a body.',
    'Headers say how long the answer may be kept, so that the next request may not be needed at all.',
    'The connection stays open for the next requests. In HTTP/2 and HTTP/3 many are under way at once.',
  ], [['Request line', '`GET /index.html HTTP/1.1`, in the text form'], ['Headers', 'a name, a colon, a value, one on each line'], ['Empty line', 'the end of the headers'], ['Body', 'what is sent along, or the page itself'], ['In HTTP/2 and HTTP/3', 'the same content in binary frames, with compressed headers']],
  'For websites, apps, programs that talk to each other, updates and films.',
  'Use it only with TLS. Cookies need the marks `Secure` and `HttpOnly`, and the header `Strict-Transport-Security` keeps browsers from going back to plain HTTP.',
  'Read the first digit. 4 means that the request was wrong, 5 that the server failed. If there is no answer at all, the fault lies below HTTP: name, connection or TLS.',
  [cite('httpSemantics', 'Methods, codes and headers.'), cite('http11', 'The text form.'), cite('httpCaching', 'How long an answer may be kept.')], '/lab/internet/http-requests'),
  protocol('websocket', [
    'The page sends an ordinary HTTP request that asks for a change of protocol.',
    'The server answers with 101, and proves with a calculated value that it understood.',
    'The connection stays open. Both sides may now send whenever they like.',
    'Messages travel in small frames. Those of the browser are masked with a random number, so that old proxies cannot be confused by their content.',
  ], [['Last part and kind, 1 byte', 'text, binary, close, ping, pong'], ['Mask bit and length, 1 to 9 bytes', 'the length takes more bytes only when it has to'], ['Mask, 4 bytes', 'from the browser only'], ['Data', 'whatever both sides agreed on']],
  'For chats, games, prices and shared documents, where both sides have news.',
  'Use `wss`, which is WebSocket over TLS. The server has to check the header `Origin`, because browsers let other pages open such connections.',
  'A connection that breaks after exactly one minute was closed by a proxy that saw no traffic. Send a ping now and then, or raise the limit.',
  [cite('websocket', 'The opening and the frames.')], '/learn/http-and-the-web'),
  protocol('server-sent-events', [
    'The page asks for an address with an ordinary GET.',
    'The server answers with the type `text/event-stream`, and does not finish the answer.',
    'Whenever there is news, it adds some lines of text and an empty line.',
    'If the connection breaks, the browser opens it again by itself, and says which event it saw last.',
  ], [['`data:`', 'the content, one or several lines'], ['`event:`', 'a name for the kind of news'], ['`id:`', 'a number for continuing after a break'], ['`retry:`', 'how many milliseconds to wait before trying again']],
  'For news in one direction: progress, notices, results that come in one by one.',
  'It is ordinary HTTP, with the same rules for login, cookies and other sites.',
  'If nothing arrives until the very end, a proxy in between is collecting the answer. Over HTTP/1.1 browsers open only about six connections to one site, and each stream uses one of them.',
  [cite('mdnSse', 'Format, reconnecting and the limit on connections.')], '/learn/http-and-the-web'),
]
