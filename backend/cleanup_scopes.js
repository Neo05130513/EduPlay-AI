const { readState, writeState } = require('./storage');
const KEEP_SCOPE = process.env.KEEP_SCOPE || 'global';
const DRY_RUN = process.env.DRY_RUN === '1';

function main() {
  const state = readState();
  if (!state || !state.scopes || typeof state.scopes !== 'object') {
    console.log('No dashboard action state found.');
    return;
  }

  const allScopes = Object.keys(state.scopes);
  const removedScopes = allScopes.filter((scopeKey) => scopeKey !== KEEP_SCOPE);

  if (DRY_RUN) {
    console.log(JSON.stringify({ keepScope: KEEP_SCOPE, removedScopes, dryRun: true }, null, 2));
    return;
  }

  state.scopes = Object.fromEntries(
    Object.entries(state.scopes).filter(([scopeKey]) => scopeKey === KEEP_SCOPE)
  );

  if (state.scopeMeta && typeof state.scopeMeta === 'object') {
    state.scopeMeta = Object.fromEntries(
      Object.entries(state.scopeMeta).filter(([scopeKey]) => scopeKey === KEEP_SCOPE)
    );
  }

  writeState(state);
  console.log(JSON.stringify({ keepScope: KEEP_SCOPE, removedScopes, dryRun: false }, null, 2));
}

main();
