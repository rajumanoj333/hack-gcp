# Knowledge Sources

Drop curated source material here. Supported file types:

- `.pdf`
- `.txt`
- `.md`
- `.html` (saved web pages)

For URLs, save the page locally first (browser → Save As → "Webpage, complete") and drop the
HTML here, or convert to PDF.

## Workflow

1. Place files into this folder (subfolders allowed).
2. From `backend/`, run:
   ```bash
   python -m app.rag_setup ../knowledge
   ```
3. Copy the printed `RAG_CORPUS_NAME=...` line into `backend/.env`.
4. Restart the backend.

The agent will only answer using these sources. If retrieval returns nothing, it refuses
rather than fabricating.
