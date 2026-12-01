// ExtendScript can lack JSON. Run the plan reader in that configuration.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({JSON: undefined}, {codeGeneration: {strings:false, wasm:false}});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../ae/00_core.jsx'), 'utf8'), context);
for (const text of ['null','true','false','-42.1e+3','[]','{}','"日本語"','["",[],{},false]',
  '{"name":"A\\nB","markers":[0,1.5],"active":true}', '"\\u65e5\\u672c\\t\\/\\\\\\""']) {
  assert.deepEqual(JSON.stringify(context.jzParseJSON(text)), JSON.stringify(JSON.parse(text)));
}
const fixture = fs.readFileSync(path.join(__dirname, '../ae/data.json'), 'utf8');
assert.deepEqual(JSON.stringify(context.jzParseJSON('\ufeff' + fixture)), JSON.stringify(JSON.parse(fixture)));
for (const text of ['', '[1,]', '{"a":}', '{"a":1,}', 'null x', '01', '"\\q"', '"unterminated',
  '+3', '1.', '[true false]', '{"a":1} x']) assert.throws(() => context.jzParseJSON(text));
console.log('Plan JSON: valid values, bundled catalog and malformed data checked.');
