// Whitespace Squeezer: collapse space/tab runs to one space, trim each line.
// Byte-level scan: only 0x20, 0x09 and 0x0A are special, every other byte
// (UTF-8 sequences, BOM, VT/FF, Unicode spaces) passes through unchanged.
const fs = require('node:fs');

function squeeze(buf) {
  const out = Buffer.allocUnsafe(buf.length);
  let o = 0;
  let pending = 0;
  let lineStart = 1;
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (c === 32 || c === 9) {
      if (!lineStart) pending = 1;
    } else if (c === 10) {
      out[o++] = 10;
      pending = 0;
      lineStart = 1;
    } else {
      if (pending) { out[o++] = 32; pending = 0; }
      out[o++] = c;
      lineStart = 0;
    }
  }
  return out.subarray(0, o);
}

const arg = process.argv[2];
if (arg) {
  fs.writeSync(1, squeeze(fs.readFileSync(arg)));
} else {
  const name = fs.readdirSync('/input')[0];
  const result = squeeze(fs.readFileSync('/input/' + name));
  fs.writeFileSync('/output/' + name.slice(0, -3) + '.out', result);
}
