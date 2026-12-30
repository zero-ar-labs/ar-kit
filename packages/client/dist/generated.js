function withQuery(path, values) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(values)) {
        if (value !== undefined)
            query.set(name, String(value));
    }
    const encoded = query.toString();
    return encoded ? path + '?' + encoded : path;
}
export class GeneratedRoutes {
    transport;
    constructor(transport) {
        this.transport = transport;
    }
    health() {
        return this.transport.json('GET', `/v1/health`);
    }
    databaseDoctor() {
        return this.transport.json('GET', `/v1/database/doctor`);
    }
    listRuns(query = {}) {
        return this.transport.json('GET', withQuery(`/v1/runs`, { cursor: query.cursor, limit: query.limit, lifecycle_state: query.lifecycle_state, completion_class: query.completion_class, review_state: query.review_state, publication_ref: query.publication_ref, created_from: query.created_from, created_before: query.created_before, correlation_id: query.correlation_id }));
    }
    createRun(body) {
        return this.transport.json('POST', `/v1/runs`, body);
    }
    createDeferredRun(body) {
        return this.transport.json('POST', `/v1/runs/deferred`, body);
    }
    snapshot(run_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}`);
    }
    requestCapabilityAdmission(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/capability-admissions`, body);
    }
    listCapabilityAdmissions(run_id, query = {}) {
        return this.transport.json('GET', withQuery(`/v1/runs/${encodeURIComponent(run_id)}/capability-admissions`, { cursor: query.cursor, limit: query.limit }));
    }
    inspectCapabilityAdmission(run_id, request_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/capability-admissions/${encodeURIComponent(request_id)}`);
    }
    decideCapabilityAdmission(run_id, request_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/capability-admissions/${encodeURIComponent(request_id)}/decisions`, body);
    }
    cancelCapabilityAdmission(run_id, request_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/capability-admissions/${encodeURIComponent(request_id)}/cancellations`, body);
    }
    verificationPlan(run_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/verification-plan`);
    }
    result(run_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/result`);
    }
    outputs(run_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/outputs`);
    }
    reverseVerification(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/verification-reversals`, body);
    }
    records(run_id, after = 0) {
        return this.transport.json('GET', withQuery(`/v1/runs/${encodeURIComponent(run_id)}/records`, { after: after }));
    }
    control(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/controls`, body);
    }
    recordExternalObservation(run_id, body, participant_token = undefined) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/observations`, body, { ...(participant_token !== undefined ? { "X-Zero-AR-Participant-Token": participant_token } : {}) });
    }
    decideEffect(run_id, effect_id, body, participant_token) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/effects/${encodeURIComponent(effect_id)}/decisions`, body, { "X-Zero-AR-Participant-Token": participant_token });
    }
    reissueEffectGrant(run_id, body, participant_token) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/effect-grants/reissuances`, body, { "X-Zero-AR-Participant-Token": participant_token });
    }
    fork(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/forks`, body);
    }
    reexecute(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/reexecutions`, body);
    }
    start(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/start`, body);
    }
    resume(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/resume`, body);
    }
    amendBudgets(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/budget-amendments`, body);
    }
    resumeDeferred(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/resume-deferred`, body);
    }
    createRuntimeArtifactSession(body) {
        return this.transport.json('POST', `/v1/artifact-sessions`, body);
    }
    runtimeArtifactUploadStatus(session_id) {
        return this.transport.json('GET', `/v1/artifact-sessions/${encodeURIComponent(session_id)}`);
    }
    commitRuntimeArtifact(session_id) {
        return this.transport.json('POST', `/v1/artifact-sessions/${encodeURIComponent(session_id)}/commits`);
    }
    rebuildProjection(run_id) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/projection-rebuilds`);
    }
    eraseSubject(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/erasures`, body);
    }
    checkRunContinuation(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/continuation-checks`, body);
    }
    continueImportedRun(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/continuations`, body);
    }
    handoffRun(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/handoff`, body);
    }
    continuationDestination() {
        return this.transport.json('GET', `/v1/continuation-destination`);
    }
    createPublicationSession(body) {
        return this.transport.json('POST', `/v1/publication-sessions`, body);
    }
    stagePublicationBlob(session_id, body) {
        return this.transport.json('POST', `/v1/publication-sessions/${encodeURIComponent(session_id)}/blobs`, body);
    }
    publicationBlobUploadStatus(session_id, content_ref) {
        return this.transport.json('GET', `/v1/publication-sessions/${encodeURIComponent(session_id)}/blobs/${encodeURIComponent(content_ref)}`);
    }
    finishPublicationBlobUpload(session_id, content_ref) {
        return this.transport.json('POST', `/v1/publication-sessions/${encodeURIComponent(session_id)}/blobs/${encodeURIComponent(content_ref)}/commits`);
    }
    commitPublication(session_id, body) {
        return this.transport.json('POST', `/v1/publication-sessions/${encodeURIComponent(session_id)}/commits`, body);
    }
    getPublication(publication_ref) {
        return this.transport.json('GET', `/v1/publications/${encodeURIComponent(publication_ref)}`);
    }
    getDeclaration(content_ref) {
        return this.transport.json('GET', `/v1/declarations/${encodeURIComponent(content_ref)}`);
    }
    setRegistryAlias(body) {
        return this.transport.json('POST', `/v1/registry/aliases`, body);
    }
    deprecateRef(body) {
        return this.transport.json('POST', `/v1/registry/deprecations`, body);
    }
    quarantineRef(body) {
        return this.transport.json('POST', `/v1/registry/quarantines`, body);
    }
    setIntakeDrain(body) {
        return this.transport.json('POST', `/v1/intake-drains`, body);
    }
    recordIdentityMigrationEvent(body) {
        return this.transport.json('POST', `/v1/product-identity/migration-events`, body);
    }
    reconcileEffects(run_id) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/reconciliations`);
    }
    operatorAudit() {
        return this.transport.json('GET', `/v1/operator-audit`);
    }
    reviewInbox(query = {}) {
        return this.transport.json('GET', withQuery(`/v1/reviews/pending`, { kind: query.kind, state: query.state, limit: query.limit }));
    }
    admitModelAdapter(body) {
        return this.transport.json('POST', `/v1/model-adapters`, body);
    }
    createExternalCredentialBinding(body) {
        return this.transport.json('POST', `/v1/credential-bindings`, body);
    }
    protectedCredentialIngest(body) {
        return this.transport.json('POST', `/v1/credential-bindings/protected-ingest`, body);
    }
    inspectCredentialBinding(binding_ref) {
        return this.transport.json('GET', `/v1/credential-bindings/${encodeURIComponent(binding_ref)}`);
    }
    rotateExternalCredential(binding_ref, body) {
        return this.transport.json('POST', `/v1/credential-bindings/${encodeURIComponent(binding_ref)}/rotations`, body);
    }
    rotateProtectedCredential(binding_ref, body) {
        return this.transport.json('POST', `/v1/credential-bindings/${encodeURIComponent(binding_ref)}/protected-rotations`, body);
    }
    revokeCredentialBinding(binding_ref, body) {
        return this.transport.json('POST', `/v1/credential-bindings/${encodeURIComponent(binding_ref)}/revocations`, body);
    }
    createProviderInstance(body) {
        return this.transport.json('POST', `/v1/provider-instances`, body);
    }
    listProviderInstances() {
        return this.transport.json('GET', `/v1/provider-instances`);
    }
    discoverProviderModels(instance_ref, body) {
        return this.transport.json('POST', `/v1/provider-instances/${encodeURIComponent(instance_ref)}/model-discoveries`, body);
    }
    syncProviderCatalogue(instance_ref, body) {
        return this.transport.json('POST', `/v1/provider-instances/${encodeURIComponent(instance_ref)}/catalogue-syncs`, body);
    }
    providerCatalogue(instance_ref) {
        return this.transport.json('GET', `/v1/provider-instances/${encodeURIComponent(instance_ref)}/catalogue`);
    }
    enableProviderModel(instance_ref, body) {
        return this.transport.json('POST', `/v1/provider-instances/${encodeURIComponent(instance_ref)}/model-enablement`, body);
    }
    modelPool() {
        return this.transport.json('GET', `/v1/model-pool`);
    }
    setModelAlias(body) {
        return this.transport.json('POST', `/v1/model-pool/aliases`, body);
    }
    declareFallbackSet(body) {
        return this.transport.json('POST', `/v1/model-pool/fallback-sets`, body);
    }
    setDefaultModelAlias(body) {
        return this.transport.json('POST', `/v1/model-pool/default-alias`, body);
    }
    registerToolSource(body) {
        return this.transport.json('POST', `/v1/tool-sources`, body);
    }
    listToolSources() {
        return this.transport.json('GET', `/v1/tool-sources`);
    }
    inspectToolSource(source_ref) {
        return this.transport.json('GET', `/v1/tool-sources/${encodeURIComponent(source_ref)}`);
    }
    testToolSource(source_ref) {
        return this.transport.json('POST', `/v1/tool-sources/${encodeURIComponent(source_ref)}/tests`);
    }
    syncToolSourceCatalogue(source_ref, body) {
        return this.transport.json('POST', `/v1/tool-sources/${encodeURIComponent(source_ref)}/catalogue-syncs`, body);
    }
    toolSourceCatalogue(source_ref) {
        return this.transport.json('GET', `/v1/tool-sources/${encodeURIComponent(source_ref)}/catalogue`);
    }
    enableToolSourceTools(source_ref, body) {
        return this.transport.json('POST', `/v1/tool-sources/${encodeURIComponent(source_ref)}/tool-enablement`, body);
    }
    disableToolSource(source_ref, body) {
        return this.transport.json('POST', `/v1/tool-sources/${encodeURIComponent(source_ref)}/disablement`, body);
    }
    removeToolSource(source_ref, body) {
        return this.transport.json('POST', `/v1/tool-sources/${encodeURIComponent(source_ref)}/removal`, body);
    }
    registerSource(body) {
        return this.transport.json('POST', `/v1/sources`, body);
    }
    listSources() {
        return this.transport.json('GET', `/v1/sources`);
    }
    inspectSource(source_ref) {
        return this.transport.json('GET', `/v1/sources/${encodeURIComponent(source_ref)}`);
    }
    snapshotSource(source_ref) {
        return this.transport.json('POST', `/v1/sources/${encodeURIComponent(source_ref)}/snapshots`);
    }
    listSourceSnapshotMembers(source_ref, query = {}) {
        return this.transport.json('GET', withQuery(`/v1/sources/${encodeURIComponent(source_ref)}/snapshot-members`, { cursor: query.cursor, limit: query.limit }));
    }
    preflightSource(source_ref) {
        return this.transport.json('POST', `/v1/sources/${encodeURIComponent(source_ref)}/preflight`);
    }
    registerEnvironment(body) {
        return this.transport.json('POST', `/v1/environments`, body);
    }
    environmentCapabilities() {
        return this.transport.json('GET', `/v1/environment-capabilities`);
    }
    publishEnvironment(profile_ref) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/publications`);
    }
    enableEnvironment(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/enablement`, body);
    }
    drainEnvironment(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/drain`, body);
    }
    disableEnvironment(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/disablement`, body);
    }
    rotateEnvironmentCredentials(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/credential-rotations`, body);
    }
    listEnvironments() {
        return this.transport.json('GET', `/v1/environments`);
    }
    inspectEnvironment(profile_ref) {
        return this.transport.json('GET', `/v1/environments/${encodeURIComponent(profile_ref)}`);
    }
    doctorEnvironment(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/doctor`, body);
    }
    conformEnvironment(profile_ref, body) {
        return this.transport.json('POST', `/v1/environments/${encodeURIComponent(profile_ref)}/conformance`, body);
    }
    listEnvironmentJobs() {
        return this.transport.json('GET', `/v1/environment-jobs`);
    }
    observeEnvironmentJob(job_id) {
        return this.transport.json('GET', `/v1/environment-jobs/${encodeURIComponent(job_id)}`);
    }
    cancelEnvironmentJob(body) {
        return this.transport.json('POST', `/v1/environment-job-cancellations`, body);
    }
    reconcileEnvironmentJob(body) {
        return this.transport.json('POST', `/v1/environment-job-reconciliations`, body);
    }
    teardownEnvironment(body) {
        return this.transport.json('POST', `/v1/environment-teardowns`, body);
    }
    abandonEnvironment(body) {
        return this.transport.json('POST', `/v1/environment-abandonments`, body);
    }
    sweepEnvironments(body) {
        return this.transport.json('POST', `/v1/environment-sweeps`, body);
    }
    environmentMetrics() {
        return this.transport.json('GET', `/v1/environment-metrics`);
    }
    writeMemoryAssertion(body) {
        return this.transport.json('POST', `/v1/memory/assertions`, body);
    }
    supersedeMemoryAssertion(assertion_id, body) {
        return this.transport.json('POST', `/v1/memory/assertions/${encodeURIComponent(assertion_id)}/supersessions`, body);
    }
    readMemoryHistory(body) {
        return this.transport.json('POST', `/v1/memory/history-reads`, body);
    }
    eraseMemorySubject(body) {
        return this.transport.json('POST', `/v1/memory/subject-erasures`, body);
    }
    exportMemorySubject(body) {
        return this.transport.json('POST', `/v1/memory/exports`, body);
    }
    importMemorySubject(body) {
        return this.transport.json('POST', `/v1/memory/imports`, body);
    }
    readRunMemory(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/memory-reads`, body);
    }
    contextReplay(run_id, turn) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/contexts/${encodeURIComponent(turn)}`);
    }
    wakeSchedulerReport() {
        return this.transport.json('GET', `/v1/scheduler/wakes`);
    }
    controllers(run_id) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/controllers`);
    }
    calibrateAttention(body) {
        return this.transport.json('POST', `/v1/attention/calibrations`, body);
    }
    publishAttentionCapacitySnapshot(body) {
        return this.transport.json('POST', `/v1/attention/capacity-snapshots`, body);
    }
    currentAttentionCapacitySnapshot() {
        return this.transport.json('GET', `/v1/attention/capacity-snapshots/current`);
    }
    attentionDashboard() {
        return this.transport.json('GET', `/v1/attention/dashboard`);
    }
    sweepArtifacts(body) {
        return this.transport.json('POST', `/v1/artifact-sweeps`, body);
    }
    rebuildRegistry() {
        return this.transport.json('POST', `/v1/registry/rebuilds`);
    }
    rebuildLearning() {
        return this.transport.json('POST', `/v1/learning/rebuilds`);
    }
    registerLearningTask(body) {
        return this.transport.json('POST', `/v1/learning/tasks`, body);
    }
    declareDestination(body) {
        return this.transport.json('POST', `/v1/learning/destinations`, body);
    }
    grantLearningRights(body) {
        return this.transport.json('POST', `/v1/learning/rights`, body);
    }
    withdrawLearningRights(rights_ref, body) {
        return this.transport.json('POST', `/v1/learning/rights/${encodeURIComponent(rights_ref)}/withdrawals`, body);
    }
    recordReview(run_id, turn, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/turns/${encodeURIComponent(turn)}/reviews`, body);
    }
    reviewHistory(run_id, turn) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/turns/${encodeURIComponent(turn)}/reviews`);
    }
    capturedDecision(run_id, turn) {
        return this.transport.json('GET', `/v1/runs/${encodeURIComponent(run_id)}/turns/${encodeURIComponent(turn)}/decision`);
    }
    withdrawReview(review_ref, body) {
        return this.transport.json('POST', `/v1/learning/reviews/${encodeURIComponent(review_ref)}/withdrawals`, body);
    }
    recordOutcome(body) {
        return this.transport.json('POST', `/v1/learning/outcomes`, body);
    }
    exportDataset(body) {
        return this.transport.json('POST', `/v1/learning/datasets`, body);
    }
    getDataset(dataset_ref) {
        return this.transport.json('GET', `/v1/learning/datasets/${encodeURIComponent(dataset_ref)}`);
    }
    sweepLearningLineage() {
        return this.transport.json('POST', `/v1/learning/sweeps`);
    }
    freezeEvaluation(body) {
        return this.transport.json('POST', `/v1/learning/evaluations`, body);
    }
    getEvaluation(evaluation_ref) {
        return this.transport.json('GET', `/v1/learning/evaluations/${encodeURIComponent(evaluation_ref)}`);
    }
    recordQualification(evaluation_ref, body) {
        return this.transport.json('POST', `/v1/learning/evaluations/${encodeURIComponent(evaluation_ref)}/qualifications`, body);
    }
    setLearningCapacity(body) {
        return this.transport.json('POST', `/v1/learning/capacity`, body);
    }
    registerTrainer(body) {
        return this.transport.json('POST', `/v1/learning/trainers`, body);
    }
    requestTraining(body) {
        return this.transport.json('POST', `/v1/learning/training-jobs`, body);
    }
    trainingJob(request_ref) {
        return this.transport.json('GET', `/v1/learning/training-jobs/${encodeURIComponent(request_ref)}`);
    }
    reconcileTraining(request_ref) {
        return this.transport.json('POST', `/v1/learning/training-jobs/${encodeURIComponent(request_ref)}/reconciliations`);
    }
    acknowledgeOverrun(request_ref, body) {
        return this.transport.json('POST', `/v1/learning/training-jobs/${encodeURIComponent(request_ref)}/acknowledgments`, body);
    }
    stageRelease(body) {
        return this.transport.json('POST', `/v1/learning/releases`, body);
    }
    listReleases() {
        return this.transport.json('GET', `/v1/learning/releases`);
    }
    checkRelease(release_ref, body) {
        return this.transport.json('POST', `/v1/learning/releases/${encodeURIComponent(release_ref)}/checks`, body);
    }
    approveRelease(release_ref, body) {
        return this.transport.json('POST', `/v1/learning/releases/${encodeURIComponent(release_ref)}/approvals`, body);
    }
    withholdRelease(release_ref, body) {
        return this.transport.json('POST', `/v1/learning/releases/${encodeURIComponent(release_ref)}/withholdings`, body);
    }
    rollbackRelease(release_ref, body) {
        return this.transport.json('POST', `/v1/learning/releases/${encodeURIComponent(release_ref)}/rollbacks`, body);
    }
    activeRelease(task) {
        return this.transport.json('GET', `/v1/learning/tasks/${encodeURIComponent(task)}/release`);
    }
    startReleasedRun(task, body) {
        return this.transport.json('POST', `/v1/learning/tasks/${encodeURIComponent(task)}/runs`, body);
    }
    replayVerifiedRun(run_id, body) {
        return this.transport.json('POST', `/v1/runs/${encodeURIComponent(run_id)}/replays`, body);
    }
    registryAliasHistory(alias) {
        return this.transport.json('GET', `/v1/registry/aliases/${encodeURIComponent(alias)}/history`);
    }
    toolSourceDrift(source_ref) {
        return this.transport.json('GET', `/v1/tool-sources/${encodeURIComponent(source_ref)}/drift`);
    }
    listEffectTargets() {
        return this.transport.json('GET', `/v1/effect-targets`);
    }
}
