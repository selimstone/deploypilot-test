# DeployPilot Live Test

A small, dependency-free Node.js HTTP application used to verify a real DeployPilot deployment.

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
