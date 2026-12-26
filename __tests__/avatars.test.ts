import { prismaMock } from '../__mocks__/singleton';
import { getAvatarUrl, refreshAvatars } from '../src/helpers/refreshAvatars';

jest.mock('../src/utils/env', () => ({ env: {} }));
jest.mock('../src/lib/leaderboardCache', () => ({ clearCachedLeaderboard: jest.fn() }));

const account = (id: string, image: string) => ({ userId: `user-${id}`, providerAccountId: id, user: { image } });

describe('Discord avatar refresh', () => {
  it('builds static and animated avatar URLs, or null without a picture', () => {
    expect(getAvatarUrl({ id: '1', avatar: 'abc' })).toBe('https://cdn.discordapp.com/avatars/1/abc.png');
    expect(getAvatarUrl({ id: '1', avatar: 'a_abc' })).toBe('https://cdn.discordapp.com/avatars/1/a_abc.gif');
    expect(getAvatarUrl({ id: '1', avatar: null })).toBeNull();
  });

  it('only updates changed avatars and continues past failures', async () => {
    prismaMock.account.findMany.mockResolvedValue([
      account('1', 'https://cdn.discordapp.com/avatars/1/same.png'),
      account('2', 'https://cdn.discordapp.com/avatars/2/old.png'),
      account('3', 'https://cdn.discordapp.com/avatars/3/new.png')
    ] as any);

    const result = await refreshAvatars(async (id) => {
      if (id === '1') return { id, avatar: 'same' };
      if (id === '2') throw new Error('Unknown User');
      return { id, avatar: 'newer' };
    });

    expect(result).toEqual({ updated: 1, failed: 1 });
    expect(prismaMock.user.update).toHaveBeenCalledTimes(1);
    expect(prismaMock.user.update).toHaveBeenCalledWith({ where: { id: 'user-3' }, data: { image: 'https://cdn.discordapp.com/avatars/3/newer.png' } });
  });
});
