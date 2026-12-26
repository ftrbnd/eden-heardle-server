import { prismaMock } from '../__mocks__/singleton';
import { getNextDailySong, resetGuesses, updateAllStreaks, updateDailySong } from '../src/helpers/updateDatabase';
import { mockNextDailySong } from '../__mocks__/data';

describe('Test database interactions with Prisma mock', () => {
  it("should reset the streaks of users who didn't guess correctly", async () => {
    prismaMock.statistics.updateMany.mockResolvedValue({ count: 1 });

    await updateAllStreaks();

    expect(prismaMock.statistics.updateMany).toHaveBeenCalledTimes(1);
    expect(prismaMock.statistics.updateMany).toHaveBeenCalledWith({
      where: { user: { guesses: { isNot: { songs: { some: { correctStatus: 'CORRECT' } } } } } },
      data: { currentStreak: 0 }
    });
  });

  it('should reset all guesses', async () => {
    prismaMock.guessedSong.delete.mockImplementation();
    const response = await resetGuesses();

    expect(response).toBeUndefined();
  });

  it('should get the next daily song', async () => {
    prismaMock.dailySong.findUnique.mockResolvedValue(mockNextDailySong);

    const newDailySong = await getNextDailySong();

    expect(newDailySong).toHaveProperty('name', 'Gravity');
  });

  it('should update the new daily song', async () => {
    const newDailySong = {
      ...mockNextDailySong,
      id: '0'
    };

    prismaMock.dailySong.upsert.mockResolvedValue(newDailySong);
    const resolvedSong = await updateDailySong(newDailySong);

    expect(resolvedSong).toEqual({
      id: '0',
      name: 'Gravity',
      album: 'End Credits',
      cover: 'https://i1.sndcdn.com/artworks-000123341011-uyahoc-t500x500.jpg',
      duration: 231,
      heardleDay: 101,
      link: 'https://youtu.be/f1eMI0d-1Hs',
      startTime: 24,
      nextReset: null
    });
  });
});
