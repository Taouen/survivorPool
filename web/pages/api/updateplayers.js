import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { players } = req.body;

  const transaction = Client.transaction();

  players.forEach(({ _id, paid }) => {
    transaction.patch(_id, (patch) => patch.set({ paid }));
  });

  try {
    const result = await transaction.commit();
    sendSuccessResponse(res, 'Updates completed successfully', result);
  } catch (err) {
    sendErrorResponse(res, `An error occurred in one or more update requests: ${err}`);
  }
}
