# How we tested a contested pick

In the sample draft, one champion has the highest practice rating at two positions. Assigning that champion to the first role produces a weaker total. This became a test case for the search and a way to explain the recommendation to a coach.

## JetBrains tooling

We ran the IntelliJ IDEA 2026.3 command-line formatter with a project code style on the HTML, CSS and three JavaScript files. We then ran the IntelliJ IDEA offline inspector on a separate project copy. It examined the HTML, styles, roster, planner and assignment engine. Its unused-selector report led us to remove redundant selectors from three shared CSS rules and make the monospace fallback explicit.

The inspector also flagged computed attributes in JavaScript templates. We checked their rendered states in the browser. Earlier picks were disabled, a current ban expired in the next game, and the grade editor recalculated the recommendation.

## AI-assisted development

OpenAI Codex assisted with implementation, fictional ratings, test design, review and the annotated demo. The assignment tests compare the solution to a separate exhaustive search across 128 small, reproducible pools. The planner runs locally with no inference service. Grades represent practice assumptions and can be changed by the coach.

The demonstration uses actual screen captures from a local session. It shows the substitution reducing a five-role score from 22 to 21, records a game, then changes a grade and checks the next recommendation.
