## Releasing

### Update the version numbers:

For a stable release, start from the up-to-date source branch intended for the
release and create a branch named `chore/release-<version>`. Prepare the version
and changelog there, then submit the changes for review and merge into `master`.
From the list of new commits since the last release, determine what kind of
release you're making: is it a patch? A new minor?

For a patch, run:

```sh
pnpm update-version patch
```

or for a new minor:

```sh
pnpm update-version minor
```

If you need to jump to a higher version number (e.g. if you're skipping some BCL versions, upgrading from BCL 2.3.x to 2.6.y), you will have to provide the version number manually:

```sh
pnpm update-version 2.6.0
```

Running `pnpm update-version` without arguments opens Lerna's interactive version
selection prompt. It does not infer a version from commit messages with the
current configuration.

The script uses `--force-publish` to update every workspace package, including
unchanged packages, so their versions match `lerna.json`. It updates versions
locally without committing, tagging, pushing, or publishing. Version preparation
is allowed on `chore/release-*` and `OEL-*` branches; publishing applies the
stricter stable and preview branch rules below.

### Create a change log entry for the release:

You'll need an [access token for the GitHub API](https://help.github.com/articles/creating-an-access-token-for-command-line-use/). Save it to this environment variable: `export GITHUB_AUTH="..."`

- Run `pnpm run changelog`. The command will find all the labeled pull requests merged since the last release and create a change log entry with all the changes and links to PRs and their authors.
- Copy and paste the output from the changelog generator to `CHANGELOG.md`.

### Publish the packages:

Packages are published by `.github/workflows/publish.yml` using npm trusted
publishing (OIDC). No npm publishing token or local npm login is required for
the workflow.

For a stable release:

1. Commit the version changes and changelog, and merge them into `master`.
2. Wait for CI to pass for that commit.
3. Open GitHub Actions, select **Publish npm packages**, and click **Run workflow**.
4. Select `master` and the `stable` release type.
5. After validation passes, an authorized reviewer approves the `npm-publish`
   deployment under **Review deployments** in the workflow run.
6. Check the workflow result and the package versions on npm before creating
   the GitHub release. Stable versions must have a nonzero major version and
   are published with the `latest` npm dist-tag.

For a branch preview:

1. On an `OEL-N-...` branch, manually set the version with `pnpm update-version`
   to `0.N.TIMESTAMP`, for example `0.5286.202612021430`. Timestamps may contain
   8, 12, or 14 digits. Use a new version for each preview; npm does not permit
   reusing a published version.
   For example:

   ```sh
   pnpm update-version 0.5286.202612021430
   ```

2. Commit and push the version changes. If the branch has an open PR, wait for
   CI to pass for that commit.
3. Run **Publish npm packages**, selecting that branch and the `preview` type.
4. After validation passes, an authorized reviewer approves the `npm-publish`
   deployment under **Review deployments** in the workflow run.
5. Verify the packages on npm. The workflow derives the `ticket-N` dist-tag from
   the version (for example `ticket-5286`), leaving `latest` unchanged.

All publishable package versions must match `lerna.json`. Preview ticket numbers
must match the branch prefix. Publishing runs are serialized per branch, so
previews on other branches do not replace a waiting stable release. Within one
branch, a new dispatch replaces any older waiting run but does not cancel the
running release. Use distinct preview versions when publishing from different
branches, including branches for the same ticket.
The validation job checks release metadata, audits dependencies, builds assets,
checks generated files, runs tests, and checks bundle sizes for the selected
commit. All checks must pass before the publishing job starts; a manual dispatch
cannot skip them. The publishing job references the `npm-publish` environment
and waits for its configured approval rules before starting. Only that job
receives OIDC permission. Both jobs
check out the same workflow event commit, even if the branch moves afterwards.

The publishing job builds assets again in its fresh runner using the existing
publishing script, then runs `lerna publish from-package` with verbose logging
to expose OIDC errors. Lerna handles OIDC and registry publishing through its own
libraries; installing a separate npm CLI version is unnecessary. Branch
restrictions are enforced by the workflow's release validation, not by Lerna's
`from-package` mode. The workflow does not change versions, commit files,
create tags, or create GitHub releases.

### Initial trusted publisher setup:

The workflow must exist on the repository's default branch, `development`, before
GitHub offers manual dispatch. Merge the workflow there first, then include the
workflow and its versioning changes on any preview branch you want to publish
from. Promote these changes to `master` through the normal release process
before attempting a stable publish: the selected branch must contain the workflow
as well. Protect changes to the publishing workflow and
restrict repository write access to people authorized to release packages.

Before enabling publishing, create `npm-publish` under repository **Settings >
Environments** and configure:

- **Required reviewers:** the release approvers (users or teams). One listed
  reviewer must approve each stable or preview publish.
- **Prevent self-review:** enabled, so the person triggering a release cannot
  approve their own deployment.
- **Allow administrators to bypass configured protection rules:** disabled.
- **Deployment branches and tags:** selected branches, with branch rules for
  `master` and `OEL-*`. Do not add tag rules.

Adding `environment: npm-publish` to YAML alone does not configure reviewers or
branch restrictions. Finish these settings before running a release. Protect
the workflow and limit who can change environment protection settings.

Configure every publishable package on npm with:

- Provider: GitHub Actions
- Repository: `openeuropa/bootstrap-component-library`
- Workflow filename: `publish.yml`
- Environment: `npm-publish` (must match exactly)
- Permission: direct publishing

For example, with npm 11.15.0 or later, package write access, and account 2FA:

```sh
npm login
npm trust github @openeuropa/bcl-card \
  --repo openeuropa/bootstrap-component-library \
  --file publish.yml \
  --env npm-publish \
  --allow-publish
npm trust list @openeuropa/bcl-card
```

For bulk setup, enumerate non-private Lerna packages, check existing trust
configurations, and configure missing entries with a two-second delay between
requests. Do not overwrite existing trust settings without reviewing them.
Configure newly introduced packages once they exist on npm as well.

For packages already configured without an environment, replace that trusted
publisher with one bound to `npm-publish`, and remove any unbound publisher for
this workflow. Otherwise a modified workflow could omit the environment and
publish without its approval rules. Review the existing configuration with
`npm trust list PACKAGE` before replacing it.

npm may show a pending-validation deadline after configuration. Have the workflow
ready before configuring packages, and complete an OIDC publish before the
deadline shown in their settings. A local publish does not validate the workflow.
After successful migration, revoke obsolete npm publishing tokens. Keep any
credentials needed for other purposes separate.

See the [npm trusted publishing guide](https://docs.npmjs.com/trusted-publishers/)
and [npm trust bulk setup](https://docs.npmjs.com/cli/v11/commands/npm-trust/#bulk-usage).
Update the Confluence OEL Release Procedures with the same stable and preview
steps when rolling out this workflow.

### First publish of a new package:

npm requires a package to exist on the registry before its trusted publisher can
be configured. This applies to previews too: the OIDC workflow cannot create a
brand-new package. Complete this one-time setup for each new publishable package
before running the release workflow.

1. Prepare and commit a unique preview version on the ticket branch as described
   above. Obtain release approval and run the audit, asset build, generated-file
   checks, tests, and size checks before the manual publish. GitHub environment
   approval does not cover local publishing.
2. From the new package's directory, run `pnpm pack` after building the assets.
   Inspect the resulting archive to confirm the package files and dependency
   versions are correct. Publish the built package, rather than an empty
   placeholder. If several new packages depend on each other, publish their
   dependencies first.
3. Use `npm login` and interactive 2FA to publish that archive with public access
   and the ticket's preview tag. For example, replacing the archive path:

   ```sh
   npm publish /path/to/new-package.tgz --access public --tag ticket-5286
   ```

   Do not use `latest` for this preview. Publish only the new packages manually;
   the repository-root `npm publish` invokes the monorepo publishing script.

4. Configure each new package's trusted publisher using `publish.yml` and
   environment `npm-publish`, following the setup above.
5. Run the preview workflow for the same commit and version to publish the
   remaining packages. Lerna's `from-package` mode skips the versions already
   published manually.
6. Publish a subsequent unique preview version through the workflow before the
   new trusted publishers' validation deadlines. Skipping the manually published
   version does not validate OIDC for those packages. Verify their trust status
   and `ticket-N` dist-tags on npm after that publish.

### Create a new GitHub release:

Final step: create a new GitHub release from the `master` branch. The tag version should be prefixed with `v`, e.g. `v2.3.0`. As a title, you can use something like `2.3.0 (2019-06-14)` (like in the root `CHANGELOG.md` but without the link). And for the description of the release, you can copy-paste the entry generated in the root `CHANGELOG.md`.

## Troubleshooting:

If only some packages were published, inspect the failed workflow and fix the
underlying problem (for example, a missing or expired trusted publisher). Then
rerun the failed job for the same commit and release type. Lerna's `from-package`
mode discovers package versions missing from npm and publishes those remaining
versions. Verify the final versions and dist-tags across all packages.

Do not reset git history or bump the version merely to retry a partial publish.
If the package contents need to change, prepare a new version instead.

If npm reports `E422` while verifying provenance, check `repository.url` in the
rejected package's `package.json`. It must identify this repository, for example
`git+https://github.com/openeuropa/bootstrap-component-library.git`, the same as
the root `package.json`. CI and the publishing workflow check this with
`node scripts/check-package-metadata.mjs`. Keep provenance enabled and correct the
metadata. If only unpublished packages need this correction, commit it and start
a new workflow run on the updated commit using the same version. Already
published package versions are skipped. Rerunning the old job would use the old
commit and repeat the error.
