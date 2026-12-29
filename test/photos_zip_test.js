// 「写真をまとめて保存」のZIP：中の名前にWindowsで使えない文字が入らないこと。ドライブの中の名前は変わらないこと。架空の氏名のみ
const { makeContext } = require('./gasmock'); const vm = require('vm'); const assert = require('assert'); const AdmZip = require('adm-zip');
const ctx = makeContext({ props: { YEAR: '2026' } }); const run = c => vm.runInContext(c, ctx);
run('rootFolder(); adminNeed = function () {}; rosterBulk("9999", "社員番号,氏名\\n1,見本 一郎\\n2,見本 二郎", "office-csv");');
// 「*」を外すと同じ名前になる人（*000001 と **000001）も混ぜる
run('["**000001","**000002","*000001"].forEach(function (e, i) { var d = empDir("9999", e, true); photosDir(d, true).createFile(Utilities.newBlob([1, 2, i], "image/jpeg", "cert_1.jpg")); jsonSave(d, "submitted.json", { emp: e }); });');
const folders = () => run('var o = [], it = clientDir("9999", 2026).getFolders(); while (it.hasNext()) o.push(it.next().getName()); o.sort().join()');
const before = folders();
const j = run('adminApi("photos_zip", { client: "9999" })'); assert.ok(j.ok, j.error);
const es = new AdmZip(Buffer.from(j.b64, 'base64')).getEntries(), names = es.map(e => e.entryName);
assert.strictEqual(names.length, 6); assert.strictEqual(new Set(names).size, 6, '名前が重ならない');
names.forEach(n => assert.ok(/^[\w\-]+\/[\w\-.]+$/.test(n), 'Windowsで使えない文字がない: ' + n));
assert.ok(names.includes('000002/cert_1.jpg') && names.includes('000002/submitted.json'));
assert.strictEqual(new Set(es.filter(e => /jpg$/.test(e.entryName)).map(e => e.getData()[2])).size, 3, '3人分の写真がそろう');
assert.strictEqual(folders(), before); assert.ok(before.includes('**000001'), 'ドライブの中の名前はそのまま');
console.log('photos_zip_test OK');
