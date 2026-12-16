import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { players, survivors } = req.body;

  const transaction = Client.transaction();

  players.forEach(({ _id }) => {
    transaction.patch(_id, (p) =>
      p.set({ totalScore: 0, episodeScores: [], rank: [] }),
    );
  });

  survivors.forEach(({ _id }) => {
    transaction.patch(_id, (p) =>
      p.set({ totalScore: 0, episodeScores: [], eliminated: false }),
    );
  });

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
