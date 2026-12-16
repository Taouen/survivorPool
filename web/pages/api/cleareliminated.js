import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { survivors } = req.body;

  const transaction = Client.transaction();

  survivors.forEach(({ _id }) => {
    transaction.patch(_id, (patch) => patch.set({ eliminated: false }));
  });

  try {
    const result = await transaction.commit();
    sendSuccessResponse(
      res,
      'Successfully reset eliminated status for all survivors',
      result,
    );
    console.log(`Reset eliminated status for ${survivors.length} survivors`);
  } catch (err) {
    sendErrorResponse(
      res,
      `An error occurred in one or more update requests: ${err}`,
    );
    console.error(err);
  }
}
