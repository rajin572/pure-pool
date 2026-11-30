# ADR-0002: The root Postman collection is the integration contract

- **Status:** Accepted
- **Date:** 2026-11-23 (decided by the project owner)

**Context.** The backend publishes a Postman collection (12 folders, 159 requests, saved example responses, test scripts that chain ids). A copy sits at the workspace root as `Pure Pool API.postman_collection.json`. On 2026-11-23 it had the same 159 endpoints (method + path + name) as `backend_purepool/postman/Pure_Pool_API.postman_collection.json`; only the formatting differed.

**Decision.** The root collection defines what we integrate: method, path, body, query and response shape. Two views are **generated** from it by `project-docs/scripts/gen_contract.py` and never hand-edited: [../api-spec.yaml](../api-spec.yaml) (OpenAPI 3.0, examples only, no inferred schemas) and [../../05-delivery/endpoints.md](../../05-delivery/endpoints.md) (consumer tags). The Postman folders also define how the delivery work is split ([0005](0005-one-task-per-postman-folder.md)).

**Consequences.**
- Frontend types are written from the example responses. When the live backend differs from an example, log it in the blockers file and code against the live behaviour.
- When the collection is updated, re-run the generator. It fails if a new endpoint has no consumer tag.
- `backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md` is the reference for which screen uses which endpoint, but the collection wins on details.
