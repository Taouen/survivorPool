import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { survivors } = req.body;

  const transaction = Client.transaction();

  survivors.forEach(({ _id, eliminated, episodeScores, totalScore, tribeColor }) => {
    transaction.patch(_id, (patch) =>
      patch.set({ eliminated, episodeScores, totalScore, tribeColor }),
    );
  });

  try {
    const result = await transaction.commit();
    sendSuccessResponse(res, 'Survivors updated successfully', result);
  } catch (err) {
    sendErrorResponse(res, `An error occurred in one or more update requests: ${err}`);
  }
}
