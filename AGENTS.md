<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Keep shared navigation in the root shell and each major health area on its own route, because sections must remain directly addressable.
- All health data and auth go through the n8n REST API in src/lib/api.ts (JWT in localStorage `bloom_token`); with no VITE_N8N_BASE_URL the app runs on demo data with identical JSON shapes, because the user chose n8n as the official backend.
- Router uses hash history in the browser so URLs are #/path, because the user targets static hosting.
- Dashboard daily-record review uses dashboard-review.ts for validation and immutable updates; demo corrections stay in component memory, and live writes wait for a confirmed n8n contract because summaries do not expose record IDs.
