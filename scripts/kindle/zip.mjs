// A small, repeatable EPUB container: the same files always give the same bytes.
import { crc32, deflateRawSync } from 'node:zlib';

/** @param {[string, Buffer|string][]} files in order; `mimetype` must come first. */
export function zip(files) {
  if (files[0]?.[0] !== 'mimetype') throw new Error('mimetype must be the first file in an EPUB');
  const local = [], central = []; let offset = 0;
  for (const [name, content] of files) {
    const raw = Buffer.from(content), path = Buffer.from(name);
    const stored = name === 'mimetype', body = stored ? raw : deflateRawSync(raw, { level: 9 });
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0); head.writeUInt16LE(0x0800, 2); head.writeUInt16LE(stored ? 0 : 8, 4);
    head.writeUInt16LE(0, 6); head.writeUInt16LE(0x5a21, 8); // midnight, 1 January 2025
    head.writeUInt32LE(crc32(raw) >>> 0, 10); head.writeUInt32LE(body.length, 14); head.writeUInt32LE(raw.length, 18);
    head.writeUInt16LE(path.length, 22); head.writeUInt16LE(0, 24);
    local.push(Buffer.from([0x50, 0x4b, 3, 4]), head, path, body);
    const rest = Buffer.alloc(14); rest.writeUInt32LE(offset, 10);
    central.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), head, rest, path);
    offset += 30 + path.length + body.length;
  }
  const directory = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, directory, end]);
}
