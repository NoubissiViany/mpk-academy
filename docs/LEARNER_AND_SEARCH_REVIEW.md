# Learner experience and search review

Reviewed on 17 December 2026. Scope includes the 41 existing page entries in `src/app` and the new public language routes. The route review covers templates, shared navigation, authentication boundaries and relevant state transitions. It does not imply a live transaction on every route.

## What a learner can do

| Area                                                                        | Finding and response                                                                                                                                                                                |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, recurring themes, privacy and exam guides                             | Give each language a stable address. Link directly to the corresponding assessment. Explain the four skills, show an original exercise and cite exam providers.                                     |
| Free assessment and results                                                 | Show duration, writing requirements and listening preparation during loading. Count required choices, keep the existing draft recovery controls and place the score disclaimer beside the estimate. |
| Registration, login and recovery                                            | Add password visibility and persistent errors. Keep the confirmation, reset and beta flows separate from public discovery. Preserve safe return paths to feedback.                                  |
| Dashboard, progress, weaknesses, mistakes and profile                       | Prioritize today's action. Make the mobile drawer keyboard accessible and mark the active destination. Keep existing progress evidence, review links and access gates.                              |
| Lessons, practice and review                                                | Provide a route back to learning, show the current checkpoint in presentation order and move personalized practice and due reviews above the full list.                                             |
| Exam setup, session and results                                             | Put listening and navigation rules before launch. Retain one play, forward-only listening, concurrent question and option visibility, and review after submission.                                  |
| Writing and speaking                                                        | Keep submission failures visible beside the controls and allow retry after a network failure. Preserve the consent step and usage limits.                                                           |
| Settings and email preferences                                              | Display profile validation and saved status in the form. Keep unsubscribe and account management outside the public sitemap.                                                                        |
| Beta access, pricing, plan choice, checkout, payment confirmation and admin | Keep existing entitlement checks. Only include pricing when it is public. Exclude account and transaction routes from indexing by default.                                                          |

## Publishing and maintenance

- Submit [the sitemap](https://www.mpkacademy.com/sitemap.xml) on the matching production property. The canonical hostname is independent of the application callback URL. A preview hostname should not be used for sitemap submission.
- The English and French versions use self-referencing canonical URLs and reciprocal language links. Existing unprefixed links retain cookie and browser language selection. An explicitly localized URL takes priority.
- Keep public route pairs in `src/i18n/public-path.ts`. Update visible exam information and its review date together in `src/content/exam-guides.ts` after checking the linked primary sources. Keep claims about outcomes out of both visible copy and structured data.
- Run `npm run test:e2e` for the public HTML, language switching and guest assessment checks. After deployment, check the production sitemap and inspect a guide and assessment in each language using Search Console. Monitor indexing, impressions and visits to the assessment by language. Inclusion in search results or AI answers is not guaranteed.
