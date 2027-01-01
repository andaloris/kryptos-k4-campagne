// Priorite basse par defaut pour p1.cs et p1b.cs (demande de l'utilisateur : ne pas saturer le PC).
const fs = require('fs');
for (const [file, anchor] of [['p1.cs', '        IDX[0] = new int[26]; IDX[1] = new int[26];\n        Setup();'], ['p1b.cs', '        Setup();\n        string cmd = A[0];']]) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (s.includes('PriorityClass')) { console.log(file + ' deja fait'); continue; }
  if (!s.includes(anchor)) { console.error('ABSENT dans ' + file); process.exit(1); }
  s = s.replace(anchor, () => '        try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }\n' + anchor);
  fs.writeFileSync(file, s);
  console.log(file + ' OK');
}
