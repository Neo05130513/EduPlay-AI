const {
  createDefaultSnapshot,
  readState,
  resolveProviderName,
  setScopeSnapshot,
  writeState,
} = require('./storage');

const scopeKey = process.env.SMOKE_SCOPE_KEY || 'smoke_scope';

function main() {
  const state = readState();
  const snapshot = createDefaultSnapshot();
  snapshot.teacherAssignment = {
    lessonKeys: ['smoke-lesson'],
    lastPublishedAt: '2026-04-10 23:30:00',
  };
  snapshot.adminConfig = {
    action: 'smoke-action',
    lastAppliedAt: '2026-04-10 23:31:00',
  };

  setScopeSnapshot(state, scopeKey, snapshot);
  writeState(state);

  const nextState = readState();
  const nextSnapshot = nextState.scopes[scopeKey];
  if (!nextSnapshot) {
    throw new Error(`Scope '${scopeKey}' was not persisted`);
  }
  if (nextSnapshot.teacherAssignment.lessonKeys[0] !== 'smoke-lesson') {
    throw new Error(`Provider '${resolveProviderName()}' failed teacher assignment roundtrip`);
  }
  if (nextSnapshot.adminConfig.action !== 'smoke-action') {
    throw new Error(`Provider '${resolveProviderName()}' failed admin config roundtrip`);
  }

  console.log(
    JSON.stringify(
      {
        provider: resolveProviderName(),
        scopeKey,
        ok: true,
      },
      null,
      2
    )
  );
}

main();
