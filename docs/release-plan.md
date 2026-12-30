# Release plan (not carried out)

`main` is published by Vercel. Nothing goes there without the owner's "GO".

1. Merge the final pass into `feat/stage-2-foundation`. Lint, typecheck, unit tests, build and browser tests pass there.
2. Open the Vercel preview of the branch and look at both apps: the student app on a phone, the instructor app on a 1440px wide screen.
3. After the "GO": merge the pull request from `feat/stage-2-foundation` into `main`. Vercel publishes it.
4. Check the live app: `/build.json` shows the new commit; sign in on both sides; open Home, a lesson, a scenario, the instructor's Overview and Results.

**Going back:** in Vercel, open Deployments, choose the deployment of commit `01e6999` and promote it to production. Then revert the merge commit on `main`.
