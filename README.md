# Deadline Demon

[Open Deadline Demon on Fly](https://deadline-demon-caqge.sprites.app/) · [Watch the local walkthrough](walkthrough.gif)

An opinionated little Christmas imp for people with more unfinished projects than free evenings. It turns open GitHub issues into a finite work session. Ask for a quick win, a deadline rescue or a plan with a time limit. Checking off a task only affects your own list.

![A 30-second walkthrough showing Ugly sweater mode, importing an Express issue, asking for a 15-minute plan and starting a focus timer](walkthrough.gif)

This recording uses the local version and GitHub’s public API. In Sprite mode, the featured Express lookup uses a Fly Custom API connector for GitHub.

## Run the app

Use Node.js 20 or newer. No dependencies or API key are needed for the local version.

    node --test demon.test.mjs
    node server.mjs

Visit http://localhost:8080. The local server listens on all interfaces. Use a trusted network. The public directory also works on a static host and reads from the unauthenticated public GitHub API. A browser may limit storage if you open index.html directly.

## A one-minute demo

1. Open Settings, enable Ugly sweater mode and select Spicy. Clear sample tasks here whenever you are ready for a real queue.
2. With the starter tasks loaded, ask “I have 45 minutes for Snowbound.” The plan fits a build and patch notes into 40 minutes. Try “I'm tired” for the shortest task instead.
3. Open GitHub and use expressjs/express. Find issues, select one and import it. In Sprite mode, check the results say “GitHub via Fly Sprite.” Never type a secret into the repository box.
4. Click the imported task. Review its priority and estimate and add a deadline. Ask “I have 20 min for express.” Tap the play button on the recommendation, pause, resume and finish the job. Checking a task off before the timer finishes cancels the remainder. Only full sessions count as focused minutes.
5. Open Done to reopen a task. Settings exports and restores local JSON backups. A backup includes titles, notes, projects and session history. Keep it private.

## How the assistant works

- The in-browser agent uses a small multinomial naive Bayes classifier trained on embedded English phrases. It recognizes plans, next steps, deadlines, quick wins, progress and roasts. It extracts integer time budgets from 1 to 240 minutes and matches project names. Questions are not transmitted. This is a narrow local assistant. Its advice and jokes are written templates, and it does not call a generative model.
- A title classifier supplies a suggested first step and a time estimate. Overlapping keywords in completed tasks with recorded focus time adjust future estimates. Estimates can be edited.
- The planner scores deadline risk, priority and issue age. It reserves time for the highest-risk task, then uses a 0/1 knapsack calculation to maximize the remaining score within the budget. Replan when the list changes. Nothing is scheduled in an external calendar.
- Tasks are per browser and origin. The first-run tasks are fictional examples. Dates use the device's calendar. Background throttling can delay a completion sound. The timer uses wall-clock time to catch up on return. A day streak counts consecutive completion days, allowing the current day to be in progress.
- Imports are user-requested snapshots. The job fetches the 100 most recently updated open items, rejects pull requests and shows up to 20 new candidates. Milestones provide due dates when available. Importing never writes to GitHub. The app does not poll or close GitHub issues. Public GitHub API limits apply.
- The optional Node service runs the same triage code on Fly Sprites 2. The server reads a fixed public repository and its issues via a Fly Custom API connector for GitHub. It checks visibility, drops unrelated results, strips issue bodies and owner data, scores tasks and caches the response for three minutes. Only the featured repo goes through that gateway. Other public lookups use the browser. The app does not receive GitHub credentials.

## Deploy the contest version

For a self-hosted copy, use a fresh Sprite and a Custom API connector to the public GitHub REST API. The tests use simulated connector responses. Check your [Fly plan and limits](https://docs.fly.io/about/free-plan) before creating resources.

1. Install current [flyctl](https://fly.io/docs/flyctl/install/) and sign in to an organization with Sprites 2 enabled. Create a new private Sprite with Node 20+ available on its PATH. Replace YOUR_ORG with your organization slug.

       fly auth login
       fly sprites create -o YOUR_ORG deadline-demon --label project:deadline-demon --skip-console

2. In the Fly dashboard, open Sandboxes → Connectors → Add connector → Connect another API. Use the following settings. The public API requires no GitHub login or personal token. The Custom header option sends the value in the Access token field as the specified header. Here that value is GitHub’s [API version](https://docs.github.com/en/rest/about-the-rest-api/api-versions).

   | Setting | Value |
   | --- | --- |
   | Base API URL | `https://api.github.com` |
   | Connection name | `github` |
   | Authentication method | Custom header |
   | Custom header name | `X-GitHub-Api-Version` |
   | Access token (public version string) | `2022-11-28` |
   | Test URL | `https://api.github.com/repos/expressjs/express/issues?state=open&per_page=1` |
   | Name prefix | `deadline-demon` |
   | Labels | `project:deadline-demon` |

   Test the connection and save it. Leave **Allow all sprites** off. Check the authorized Sprite list. Fly matches both the name prefix and the label. The Node server discovers the gateway by hostname or connection name and limits its requests to the Express repository metadata and issue list. Public GitHub rate limits apply.

3. From this folder, run the following command once. It checks the local tests, pushes only the runtime and tests, checks the connector, tests a real read on the Sprite, then registers the HTTP service. It does not change visibility.

       bash deploy.sh YOUR_ORG deadline-demon

4. Review the URL and service status. Check the private app's GitHub import for expressjs/express. If the read fails, verify the Sprite label, connector test, GitHub rate limit and service logs. The service deliberately reports an error when the required connector fails. The script refuses to overwrite an existing deployment folder. The installer checks a staging copy before moving it into the deployment folder. If registration then fails, inspect the service and files before repeating the registration step.
5. Before a public launch, check costs and make sure the Sprite contains no unrelated services or private data. For an approved public launch only, the visibility command is below. Change public to sprite to restore private access.

       fly sprites config update -o YOUR_ORG deadline-demon --url-auth public

[Sprites 2 connectors](https://docs.fly.io/sprites/sprites-2/connectors) · [Sprite quickstart](https://docs.fly.io/sprites/quickstart) · [Services](https://docs.fly.io/flyctl/cmd/fly_sprites_services_register)

## Assets

The original demon illustration was generated for this project. The small icons, knit texture and styles are bundled. Jersey 10 and Space Grotesk are distributed with their respective SIL Open Font Licenses in public. No remote fonts or analytics are loaded.
