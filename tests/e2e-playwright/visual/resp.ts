import net from 'net';

type Arg = string | number;

const encode = (command: Arg[]): Buffer => {
  const parts = [`*${command.length}\r\n`];
  for (const arg of command) {
    const bytes = Buffer.byteLength(String(arg));
    parts.push(`$${bytes}\r\n${arg}\r\n`);
  }
  return Buffer.from(parts.join(''));
};

/** Reads one RESP reply starting at `start`; returns the offset after it, or -1 if the buffer ends early. */
const skipReply = (buf: Buffer, start: number): number => {
  const eol = buf.indexOf('\r\n', start);
  if (eol < 0) return -1;
  const type = String.fromCharCode(buf[start]);
  const line = buf.toString('utf8', start + 1, eol);
  const next = eol + 2;
  if (type === '-') throw new Error(`Redis error: ${line}`);
  if (type === '+' || type === ':') return next;
  if (type === '$') {
    const length = Number(line);
    if (length < 0) return next;
    return buf.length >= next + length + 2 ? next + length + 2 : -1;
  }
  if (type === '*') {
    let offset = next;
    for (let i = 0; i < Number(line); i += 1) {
      offset = skipReply(buf, offset);
      if (offset < 0) return -1;
    }
    return offset;
  }
  // RESP3 types are not requested, so anything else is a protocol surprise.
  throw new Error(`Unexpected RESP type ${type}`);
};

/** Sends commands over one connection and resolves once every reply is read. Rejects on an error reply. */
export const runCommands = (host: string, port: number, db: number, commands: Arg[][]): Promise<void> =>
  new Promise((resolve, reject) => {
    const all = [['SELECT', db], ...commands];
    const socket = net.createConnection({ host, port });
    let received = Buffer.alloc(0);
    let offset = 0;
    let replies = 0;

    const fail = (error: Error) => {
      socket.destroy();
      reject(error);
    };

    socket.on('error', fail);
    socket.on('data', (chunk) => {
      received = Buffer.concat([received, chunk]);
      try {
        for (;;) {
          const next = skipReply(received, offset);
          if (next < 0) break;
          offset = next;
          replies += 1;
        }
      } catch (error) {
        fail(error as Error);
        return;
      }
      if (replies === all.length) {
        socket.end();
        resolve();
      }
    });
    socket.on('connect', () => socket.write(Buffer.concat(all.map(encode))));
  });
