# Yatharth Learns

Bilingual learning platform for Class 9 and Class 10 students.

## Project structure

- `index.html` — responsive learning homepage, question bank, quiz and Yatharth AI interface.
- `api/chat.js` — serverless chat endpoint for Yatharth AI.

## Yatharth AI deployment requirement

The chat interface sends requests to `/api/chat`. This endpoint is a serverless function and requires a compatible host such as Vercel with the `api/` directory deployed as a function.

Set `GROQ_API_KEY` as a server-side environment variable in the hosting dashboard. Never put the key in `index.html`, public JavaScript, or a committed file. Optionally set `GROQ_MODEL` to a model supported by the Groq account.

**Important:** GitHub Pages only serves static files; it does not execute `api/chat.js`. If the site is published only through GitHub Pages, the Yatharth AI interface will load but its chat requests will not work until the frontend and serverless endpoint are deployed on a compatible host.

## Safety and quality

Yatharth AI is configured as a school-level tutor, supports Hindi and English, aims to answer at the requested level of detail, and avoids requesting personal or secret information. AI-generated study material should be checked against the student's prescribed textbook.
