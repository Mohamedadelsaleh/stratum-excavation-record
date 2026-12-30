# Stratum

A single-context excavation record with a Harris matrix: every layer, cut and fill is a numbered context, and the relationships between them are the data.

Next.js 16 (App Router) · TypeScript · MongoDB · Framer Motion · no layout library.

## What it proves

The sequence is a directed acyclic graph. A relationship that would close a loop is refused at the write layer, and the refusal names the pair in the words of the domain: "Context 104 is recorded above 112, and 112 is already recorded above 104".

## Run

    cp .env.example .env.local
    npm install && npm run dev

The first request seeds 62 contexts and their relationships if the collections are empty.

## Screens

- `/` the record and the matrix side by side, with the relationship form
- `/context/[no]` one context as a full record
- `/finds` the finds register

## Phone

There is no second pane on a phone. The matrix becomes the sequence ladder: the same order, top of the sequence first, indented by depth, with the type and phase on each line. Same data, no pinch-zoom required.
