// Whitespace Squeezer: collapse space/tab runs to one space, trim each line.
// Single in-place byte pass (output is never longer than input): only
// 0x20, 0x09 and 0x0A are special, every other byte (UTF-8 sequences, BOM,
// VT/FF, Unicode spaces) passes through unchanged, so UTF-8 stays intact.
// Content runs are scanned without writes while nothing has changed yet
// (o === i), and copied byte-wise once the output has shrunk.
const fs = require('node:fs');

function squeeze(buf) {
  const n = buf.length;
  let o = 0; // write index, always <= i
  let i = 0; // read index
  let st = 0; // 0 = line start, 1 = in content, 2 = single space just written
  while (i < n) {
    let c = buf[i];
    if (c > 32) {
      st = 1;
      if (o === i) {
        do { i++; if (i >= n) break; c = buf[i]; } while (c > 32);
        o = i;
      } else {
        do { buf[o++] = c; i++; if (i >= n) break; c = buf[i]; } while (c > 32);
      }
    } else if (c === 32 || c === 9) {
      do { i++; if (i >= n) break; c = buf[i]; } while (c === 32 || c === 9);
      // A run becomes one space only between content and more content;
      // leading/trailing runs (next byte is LF or EOF) vanish.
      if (st === 1 && i < n && c !== 10) { buf[o++] = 32; st = 2; }
    } else if (c === 10) {
      buf[o++] = 10;
      i++;
      st = 0;
    } else {
      buf[o++] = c;
      i++;
      st = 1;
    }
  }
  return buf.subarray(0, o);
}

const arg = process.argv[2];
if (arg) {
  fs.writeSync(1, squeeze(fs.readFileSync(arg)));
} else {
  const name = fs.readdirSync('/input')[0];
  const result = squeeze(fs.readFileSync('/input/' + name));
  fs.writeFileSync('/output/' + name.slice(0, -3) + '.out', result);
}
