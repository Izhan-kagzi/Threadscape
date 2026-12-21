import type { IncomingMessage, ServerResponse } from 'node:http';
import { queryDiscoveryProvider } from '../../server/discovery';

type ApiRequest = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
};

type ApiResponse = ServerResponse<IncomingMessage> & {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => ApiResponse;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const query = req.query ?? {};
  const { status, body } = await queryDiscoveryProvider(query.provider, {
    category: query.category,
    q: query.q,
    page: query.page,
    per_page: query.per_page,
  });

  if (status === 200) {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  }
  res.status(status).json(body);
}
