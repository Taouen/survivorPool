import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { players } = req.body;

  const transaction = Client.transaction();

  players.forEach(({ _id }) => {
    transaction.patch(_id, (patch) =>
      patch.set({ totalScore: 0, episodeScores: [], rank: [] }),
    );
  });

  try {
    const result = await transaction.commit();
    sendSuccessResponse(res, 'Scores successfully reset for all players', result);
  } catch (err) {
    console.error(err);
    sendErrorResponse(res, `An error occurred in one or more update requests: ${err}`);
  }
}
