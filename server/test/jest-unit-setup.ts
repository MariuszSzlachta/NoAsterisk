Object.assign(process.env, {
  JWT_SECRET:
    process.env.JWT_SECRET ?? 'ci-test-secret-with-at-least-32-characters',
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET ??
    'ci-refresh-secret-with-at-least-32-characters',
});
