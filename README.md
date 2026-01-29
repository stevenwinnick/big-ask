# BigAsk

A safe, self-deployed interface for exploring BigQuery data by asking questions in natural language

## The Problems This Solves

### 1. Overwhelmed BigQuery Experts

Typically only a small number of technical experts are able to query an organization's BigQuery data. Many others, however, have important questions that they need answered using this data. This requires them to ask the data owners to produce the answers for them. As these questions become more numerous, the time of the data experts is strained writing queries on top of all their other job functions.

Recently, Google has released a set of powerful tools for interacting with this data through natural language, theoretically empowering anyone within an organization to self-serve their data query requests. Not only can they generate and execute working SQL queries to return exact data, they can also agentically explore the data to provide higher-level insights beyond the output of a single query. While these insights certainly aren't a replacement for those produced by a real insights or analytics team, they can still provide a useful starting point for further analysis to guide decision-making. Unfortunately, some limitations in these tools hinder their ability to effectively solve this problem:

### 2. The best tools are available in a limited set of interfaces

In the BigQuery UI, Gemini can be used to explain queries, write new ones, and explain BigQuery functionality using [Gemini Cloud Assist](https://docs.cloud.google.com/bigquery/docs/gemini-analyze-data). These features, however, are scattered throughout the already-lacking-in-user-friendliness BigQuery UI and thus require some foundational BigQuery and data analysis skills to use, making their barrier to entry too high for many who could benefit from them.

The most advanced features are currently available in Preview through the [Gemini CLI](https://docs.cloud.google.com/bigquery/docs/develop-with-gemini-cli). However, as a CLI, using it requires using a command-line, again putting it out-of-reach for many.

### 3. Lack of safe access control

There's a reason BigQuery access is limited to a small group. Directly authorizing access to this data via the BigQuery UI or Gemini CLI to individual users who aren't well-versed in its stewardship carries large risks of data deletion or leaks. Attempts to maintain a limited scope on those distributed permissions also requires considerable overhead without any security guarantees.

## Features

BigAsk enables anyone within an organization to easily and securely use the most powerful agentic data analysis tools available to self-serve answers to their burning questions. It addresses the problems outlined above with the following features:

### User-Friendly Web Interface

BigAsk offers a simple, familiar chat interface for asking questions in natural language, and receiving back direct query results and higher-level insights

### Centralized Access Management

Rather than having to maintain lists of permissions for each individual user, BigAsk authenticates through a single service account, whose permissions can be centrally managed

### Recommended Permissions Set with Limited Scope

The deployment instructions below provide a minimally-scoped, read-only recommended set of permissions for the service account, and instructions for limiting its access to further

### Simple Deployment

The prerequisites for this project can be configured by a Google Cloud project owner in a matter of minutes, and it can run locally or deployed to Google Cloud Run with a single command

### Customizability and Extensibility

The source code and deployment mechanisms are extremely simple and can be easily customized to fit your exact needs

## Deployment Instructions

This project can be run locally or deployed to Google Cloud Run with a single command, or easily built and deployed using your preferred deployment mechanism.

### Prerequisites

- A Google Cloud project with
  - The following APIs enabled
    - BigQuery
    - Dataplex Universal Catalog
    - Gemini
    - Gemini for Google Cloud
    - Data Analytics with Gemini
  - A service account with the following permissions
    - `roles/aiplatform.user`
    - `roles/bigquery.user`
    - `roles/bigquery.metadataViewer`
      - Access can be restricted to specific datasets by granting the BigQuery roles only on those specific datasets instead of the entire project
    - `roles/cloudaicompanion.user`
    - `roles/dataplex.catalogViewer`
  - A [VertexAI API Key](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/start/api-keys?usertype=expressmode) linked to the service account
- For Cloud Run deployment only
  - The following APIs enabled
    - Cloud Build
    - Cloud Run Admin
  - `iam.serviceAccounts.actAs` permissions to attach the service account to the service
  - `roles/cloudrun.admin` permissions to deploy the service
- For local development only
  - The [`gcloud` CLI](https://docs.cloud.google.com/sdk/gcloud) installed locally
  - The [Gemini CLI](https://github.com/google-gemini/gemini-cli) installed locally with the following extensions
    - [BigQuery Data Analytics](https://github.com/gemini-cli-extensions/bigquery-data-analytics)
    - [BigQuery Conversational Analytics](https://github.com/gemini-cli-extensions/bigquery-conversational-analytics)
  - `iam.serviceAccounts.getAccessToken` permissions to authenticate using the service account

### Cloud Run Deployment Instructions

1. Create a `.env` file in the `backend` directory with the following variables

```sh
GOOGLE_API_KEY=YOUR_VERTEX_AI_API_KEY
GOOGLE_CLOUD_PROJECT=YOUR_GOOGLE_CLOUD_PROJECT_ID
GOOGLE_GENAI_USE_VERTEXAI=true
BIGQUERY_PROJECT=YOUR_BIGQUERY_PROJECT_NAME # (likely the same as GOOGLE_CLOUD_PROJECT)
```

2. Deploy to Cloud Run

```bash
./scripts/deploy_cloud_run.sh <REGION> <SERVICE_ACCOUNT>
```

3. Configure access to the deployed service using your method of choice

By default, the Cloud Run services are deployed with `--ingress all` (publicly reachable) but require IAM authentication. Users with `roles/run.invoker` on `big-ask-frontend` and access it via [authenticated request](https://cloud.google.com/run/docs/authenticating/developers) or [Cloud Run proxy](https://cloud.google.com/sdk/gcloud/reference/run/services/proxy). Browser-based access with Google login can be added with [Identity-Aware Proxy](https://cloud.google.com/iap/docs/enabling-cloud-run).

The service can alternatively be deployed to a private network and configured to allow unauthenticated ingress from within the network. See the Security Note below for a note on the importance of restricting access to BigAsk.

### Local Development Instructions

1. Create a `.env` file with the following variables

```sh
GOOGLE_API_KEY=YOUR_VERTEX_AI_API_KEY
GOOGLE_CLOUD_PROJECT=YOUR_GOOGLE_CLOUD_PROJECT_ID
GOOGLE_GENAI_USE_VERTEXAI=true
BIGQUERY_PROJECT=YOUR_BIGQUERY_PROJECT_NAME # (likely the same as GOOGLE_CLOUD_PROJECT)
```

2. Set your environment variables

```sh
set -a && source .env && set +a
```

3. Start the server

```sh
./scripts/start_local.sh
```

4.  Access the app by opening `http://localhost:3000` in your browser

## Security Note

Anyone with access to BigAsk can query any data the service account has access to. Thus, access to BigAsk should be restricted through, for example, deploying it to a private network, or requiring IAM authentication to access the service.
