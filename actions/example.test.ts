// example.test.ts
import { createExampleAction } from './example.ts';

describe('acme:example action', () => {
  const logger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  } as any;

  const makeCtx = (input: any) =>
    ({
      input,
      logger,
      output: jest.fn(),
    } as any);

  beforeEach(() => {
    jest.resetAllMocks();
    
    global.fetch = jest.fn();
  });

  it('succeeds when the user is a member of the owning group', async () => {
    // 1st call: /api/v4/user
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({ id: 123, username: 'alice' }),
    });

    // 2nd call: /api/v4/groups/<group>/members?per_page=100&query=alice
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => [{ id: 123 }],
    });

    const action = createExampleAction() as any;

    const ctx = makeCtx({
      repoUrl: 'gitlab.example.com?owner=platform%2Fteam&repo=my-service',
      token: 'FAKE_TOKEN',
    });

    await expect(action.handler(ctx)).resolves.toBeUndefined();

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(logger.info).toHaveBeenCalled();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('fails when the user is NOT a member of the owning group', async () => {
    // /user
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({ id: 999, username: 'bob' }),
    });

    // /groups/<group>/members
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => [{ id: 123 }],
    });

    const action = createExampleAction() as any;

    const ctx = makeCtx({
      repoUrl: 'gitlab.example.com?owner=platform/team&repo=my-service',
      token: 'FAKE_TOKEN',
    });

    await expect(action.handler(ctx)).rejects.toThrow(
      /You are not a member of the GitLab group/,
    );

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(logger.error).toHaveBeenCalled();
  });

  it('rejects badly formatted repoUrl', async () => {
    const action = createExampleAction() as any;

    const ctx = makeCtx({
      repoUrl: 'gitlab.example.com',
      token: 'FAKE_TOKEN',
    });

    await expect(action.handler(ctx)).rejects.toThrow(/Invalid repoUrl format/);
  });
});
