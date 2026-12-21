import type { IncomingMessage, ServerResponse } from 'node:http';

type ApiResponse = ServerResponse<IncomingMessage> & {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => ApiResponse;
};

export default function handler(_req: IncomingMessage, res: ApiResponse) {
  res.status(200).json({ status: 'ok' });
}
