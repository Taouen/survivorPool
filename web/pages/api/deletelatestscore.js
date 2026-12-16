import Client from '../../components/Client';
import { sendSuccessResponse, sendErrorResponse } from '../../lib/apiHelpers';

export default async function handler(req, res) {
  const { players, survivors } = req.body;
  const winnerSelected = survivors.some((survivor) => survivor.winner);

  const transaction = Client.transaction();

  players.forEach((player) => {
    const { _id, username, episodeScores, rank } = player;

    let scoreToDelete = episodeScores[episodeScores.length - 1];
    if (winnerSelected) {
      if (
        player.mvp.name === survivors.find((survivor) => survivor.winner)?.name
      ) {
        scoreToDelete += 30;
      }
    }

    transaction.patch(_id, (patch) =>
      patch
        .unset([
          `episodeScores[${episodeScores.length - 1}]`,
          `rank[${rank.length - 1}]`,
        ])
        .dec({ totalScore: scoreToDelete }),
    );
    console.log(`Queued latest score deletion for ${username}`);
  });

  survivors.forEach((survivor) => {
    const { _id, episodeScores } = survivor;
    const scoreToDelete = episodeScores[episodeScores.length - 1];

    transaction.patch(_id, (patch) =>
      patch
        .set({ winner: false })
        .unset([`episodeScores[${episodeScores.length - 1}]`])
        .dec({ totalScore: scoreToDelete }),
    );
    console.log(`Queued latest score deletion for ${survivor.name}`);
  });

  try {
    const result = await transaction.commit();
    sendSuccessResponse(res, 'Updates completed successfully', result);
  } catch (err) {
    sendErrorResponse(res, `An error occurred while deleting the latest score: ${err}`);
    console.error(err);
  }
}
