import type { IncomingMessage, ServerResponse } from 'node:http';
import { getProviderStatus } from '../../server/discovery';

type ApiResponse = ServerResponse<IncomingMessage> & {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => ApiResponse;
};

export default function handler(_req: IncomingMessage, res: ApiResponse) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json(getProviderStatus());
}
