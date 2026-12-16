import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { players, survivors } = req.body;

  const transaction = Client.transaction();

  players.forEach(({ _id, totalScore, episodeScores, rank }) => {
    transaction.patch(_id, (p) =>
      p.set({
        totalScore: totalScore,
        episodeScores: episodeScores,
        rank: rank,
      }),
    );
  });

  survivors.forEach(
    ({ _id, totalScore, episodeScores, eliminated, tribeColor, winner }) => {
      transaction.patch(_id, (survivor) =>
        survivor.set({
          totalScore: totalScore,
          episodeScores: episodeScores,
          eliminated: eliminated,
          tribeColor: tribeColor,
          winner: winner,
        }),
      );
    },
  );

  try {
    const result = await transaction.commit();
    console.log(
      `Reset ${players.length} players and ${survivors.length} survivors`,
    );
    sendSuccessResponse(
      res,
      'Scores successfully reset for all players',
      result,
    );
  } catch (err) {
    console.error(err);
    sendErrorResponse(res, `An error occurred while resetting scores: ${err}`);
  }
}
