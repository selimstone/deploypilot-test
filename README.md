# DeployPilot Live Test

A small, dependency-free Node.js HTTP application used to verify a real DeployPilot deployment.


<p align="center">
  <a href="https://github.com/sponsors/selimstone">
    <img src="https://img.shields.io/badge/Sponsor-Selim%20on%20GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Sponsor on GitHub" />
  </a>
</p>

## What it tests

- Public GitHub checkout at an exact commit SHA
- Docker image build from the repository-root Dockerfile
- Container startup on port 3000
- HTTP health check at `/`
- External reachability after DeployPilot reports the deployment as healthy

## Run locally

```bash
docker build -t deploypilot-test .
docker run --rm -p 3000:3000 deploypilot-test
```

Open http://localhost:3000 and http://localhost:3000/health.

## Live deployment through GitHub Actions

After the DeployPilot Control Plane and VPS Agent have been provisioned, add these repository Actions secrets:

- `DEPLOYPILOT_API_URL`: public HTTPS URL of the Control Plane, for example `https://api.example.com`
- `DEPLOYPILOT_ADMIN_API_KEY`: the Control Plane admin key

Then open **Actions → DeployPilot live test → Run workflow** on the `main` branch.

The workflow creates or reuses a project named `DeployPilot live test`, requests deployment of the exact commit that triggered the workflow, waits for `healthy`, and makes an HTTP request to the deployed application.

Do not add secrets to files or commit them to this repository.

## Ephemeral end-to-end validation (no VPS or domain required)

The **DeployPilot ephemeral end-to-end** workflow uses a temporary GitHub Actions Ubuntu runner. It starts PostgreSQL, builds the Control Plane and Agent from the latest public `selimstone/deploypilot` main branch, registers the Agent, and runs real Docker deployments against this repository.

The workflow verifies:
1. Control Plane database readiness.
2. Agent registration and heartbeat.
3. Project creation and task scheduling.
4. Docker build and first container deployment.
5. Public URL health check from the runner.
6. A second deployment and rollback to the previous healthy container.
7. The restored application health endpoint.

No long-lived infrastructure, domain, SSH key, or repository secret is required for this temporary CI test. GitHub-hosted runner usage is subject to the repository's GitHub Actions allowance.

The workflow runs automatically on every push to `main`. You can also run it manually with **Actions → DeployPilot ephemeral end-to-end → Run workflow → main**. A green run means the deployment lifecycle passed on an ephemeral Linux/Docker environment; it does not prove a persistent public VPS installation.

### Optional: test the real DeployPilot GitHub App without a VPS

The same ephemeral workflow can exercise the `deploypilotv22` App and short-lived installation-token checkout path:

1. Open **Settings → Secrets and variables → Actions** in this repository.
2. Add `DEPLOYPILOT_GITHUB_APP_ID` using the numeric App ID from the GitHub App's General settings.
3. Add `DEPLOYPILOT_GITHUB_APP_PRIVATE_KEY_BASE64` with the Base64-encoded contents of the App's RSA private key PEM. Keep this value in GitHub Secrets; never commit it or paste it into chat.
4. Install the DeployPilot GitHub App on `selimstone/deploypilot-test`. It needs **Contents: Read-only** (Metadata read is the standard baseline permission).
5. Run **Actions → DeployPilot ephemeral end-to-end → Run workflow → main**.

When both App secrets are set, the workflow imports the test repository through the App installation. The Agent then requests a short-lived installation token for its leased deployment task and uses it for Git checkout. When both secrets are absent, the workflow falls back to public-repository mode. Supplying only one secret is a configuration error.

Create the Base64 value locally in PowerShell without showing or sending the PEM contents:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\Downloads\deploypilotv22.pem"))
```

The private key is never written to the repository. GitHub Actions masks the secret in logs; the Control Plane uses it only in memory to sign short-lived App JWTs.

## Persistent live deployment test (requires hosted Control Plane and Agent)

The separate **DeployPilot live test** workflow targets a persistent installation. After a Control Plane and an online Agent are available, configure these repository Actions secrets:

- `DEPLOYPILOT_API_URL`: public HTTPS Control Plane URL.
- `DEPLOYPILOT_ADMIN_API_KEY`: admin API bearer key.

Then run **Actions → DeployPilot live test → Run workflow → main**. It deploys this repository's exact commit to the persistent worker and checks the deployed `/health` endpoint.