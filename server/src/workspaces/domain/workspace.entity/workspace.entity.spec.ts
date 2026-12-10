import { Workspace } from '@workspaces/domain/workspace.entity';

describe('Workspace', () => {
  describe('constructor invariants', () => {
    it('creates valid workspace', () => {
      const ws = new Workspace('ws-1', 'My Budget', new Date());
      expect(ws.id).toBe('ws-1');
      expect(ws.name).toBe('My Budget');
    });

    it.each([
      ['empty id', { id: '', name: 'Valid' }, 'Workspace ID cannot be empty'],
      [
        'empty name',
        { id: 'ws-1', name: '' },
        'Workspace name cannot be empty',
      ],
      [
        'whitespace name',
        { id: 'ws-1', name: '   ' },
        'Workspace name cannot be empty',
      ],
      [
        'name over 100 chars',
        { id: 'ws-1', name: 'a'.repeat(101) },
        'Workspace name cannot exceed 100 characters',
      ],
    ])('throws for %s', (_, props, expectedMessage) => {
      expect(() => new Workspace(props.id, props.name, new Date())).toThrow(
        expectedMessage,
      );
    });
  });

  describe('create', () => {
    it('generates unique id', () => {
      const ws1 = Workspace.create({ name: 'Test' });
      const ws2 = Workspace.create({ name: 'Test' });
      expect(ws1.id).not.toBe(ws2.id);
    });
  });
});
