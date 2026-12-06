// Serves /api/order during `npm run dev` with the same handler Vercel runs.
import type { Plugin } from 'vite';

export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/order', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const mod = await server.ssrLoadModule('/api/order.ts');
        const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
        const shim: any = {
          status(code: number) { res.statusCode = code; return shim; },
          json(v: unknown) { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(v)); },
        };
        await mod.default({ method: req.method, body }, shim);
      });
    },
  };
}
