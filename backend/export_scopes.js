const fs = require('fs');
const path = require('path');
const { readState, DATA_FILE, resolveProviderName } = require('./storage');

const OUT_FILE = process.env.OUT_FILE || path.resolve(__dirname, 'data', 'dashboard-actions-export.json');

function main() {
  const state = readState();
  fs.writeFileSync(OUT_FILE, JSON.stringify(state, null, 2), 'utf-8');
  console.log(
    JSON.stringify(
      {
        outFile: OUT_FILE,
        provider: resolveProviderName(),
        sourceFile: DATA_FILE,
        scopes: Object.keys(state.scopes).length,
      },
      null,
      2
    )
  );
}

main();
