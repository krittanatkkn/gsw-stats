# The daily refresh

One GitHub Actions workflow, [daily.yml](../.github/workflows/daily.yml), keeps the site up to date. Every day at 17:47 UTC it downloads new results, tests them, saves them if they changed, builds the site and publishes it.

It also runs after every merge or other push to `main`. That run skips the download and publishes your change with the results already saved.

If a step fails, everything after it is skipped. Visitors keep seeing the last good version.

## Set it up (once)

Do this before the first merge, or the first publish will fail.

1. On GitHub, open the repository and choose **Settings > Pages**.
2. Under **Source**, choose **GitHub Actions**.

If you merged first and the run is red, set this up and then start the workflow by hand, as described next.

## Start it by hand

Do this when you want new results without waiting for the daily run.

1. Open the **Actions** tab.
2. Choose **Refresh and publish** on the left.
3. Choose **Run workflow**, keep the branch on `main`, then choose the green **Run workflow** button.

It takes a few minutes. A green check means the site is updated.

## Switch it back on each October

GitHub turns off scheduled workflows in public repositories after 60 days without activity. That usually happens over the summer, when there are no new results.

1. Open the **Actions** tab and choose **Refresh and publish**.
2. If you see a message that the workflow is disabled, choose **Enable workflow**.
3. Start it by hand once and check that it turns green.

In October the new season's files may not exist yet. That is normal, and the site keeps showing last season until they do. From November, missing files count as a failure.

## When a run is red

Open the red run and read the step with the red cross.

| Step | What it usually means |
|---|---|
| Refresh the data | The source is down or its files look incomplete. Try again later |
| Test | The new numbers do not add up. Nothing was saved. Ask before changing a test |
| Save the data | Someone changed `main` during the run. Start it again |
| deploy | Pages is not set up yet. See "Set it up" above |
