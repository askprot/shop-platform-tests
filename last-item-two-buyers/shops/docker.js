// Runs a script inside a container of the test shop and reads the JSON it prints after "@@".
const { execFileSync } = require('child_process'), fs = require('fs');
exports.inside = (command, script) => { const o = execFileSync('docker', ['exec', '-i', ...command.map(String)], { input: script ? fs.readFileSync(script) : '', maxBuffer: 1e8, stdio: ['pipe', 'pipe', 'inherit'] }).toString(); return o.includes('@@') ? JSON.parse(o.slice(o.lastIndexOf('@@') + 2)) : o.trim(); };
