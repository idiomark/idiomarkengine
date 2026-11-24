# 4. THE TECHNICAL FRAMEWORK

This section presents the complete technical architecture for personality unlearning. We describe a multi-tier system that enables verifiable deletion of personality data from AI systems.

## 4.1 The Unlearning Taxonomy

We classify unlearning approaches into four tiers, each with increasing complexity and completeness:

### 4.1.1 Tier 1: Data-Level Deletion (Immediate)

**What it does:** Deletes personality data from storage systems

**Time:** Seconds to minutes
**Cost:** Negligible
**Completeness:** 100% for data-at-rest

**Operations:**
```sql
-- Delete Idiomark file
DELETE FROM idiomark_files WHERE user_id = ?;

-- Delete from training dataset
DELETE FROM training_data WHERE user_id = ?;

-- Delete from RAG/vector database
DELETE FROM vector_embeddings WHERE metadata->>'userId' = ?;

-- Delete from backups
DELETE FROM backup_storage WHERE user_id = ?;

-- Log deletion
INSERT INTO deletion_log (user_id, tier, timestamp, status)
VALUES (?, 'data-level', NOW(), 'complete');
```

**Limitations:**
- Does not affect the trained model
- Model retains learned patterns from the deleted data
- Sufficient for systems that only use retrieval (RAG), not for trained models

**Current industry standard:** Most AI companies stop here.

### 4.1.2 Tier 2: Retrieval-Level Filtering (Runtime)

**What it does:** Prevents the model from accessing personality data at inference time

**Time:** Minutes to hours
**Cost:** Minimal (runtime overhead)
**Completeness:** 95% for retrieval-augmented systems

**Operations:**

```typescript
// Add user to exclusion list
await db.exclusionList.insert({
  userId: userId,
  excludedAt: Date.now(),
  tier: 'retrieval-filtering'
});

// Invalidate all caches
await cache.invalidatePattern(`user:${userId}:*`);

// Notify all RAG instances
await messageBus.publish('user.excluded', { userId });
```

**Implementation in retrieval:**

```typescript
async function retrievePersonality(
  query: string,
  userId: string
): Promise<Personality | null> {

  // Check exclusion list
  const excluded = await db.exclusionList.exists(userId);
  if (excluded) {
    return null;  // User excluded, don't retrieve
  }

  // Normal retrieval
  const results = await vectorDB.search(query, {
    filter: { userId: userId },
    limit: 10
  });

  return results;
}
```

**Limitations:**
- Only works for retrieval-augmented systems
- Does not address knowledge in the base model
- Model may still "know" the user's personality from training

**Current industry standard:** Rarely implemented.

### 4.1.3 Tier 3: Approximate Unlearning (Post-Training)

**What it does:** Modifies the model to reduce its ability to reproduce the user's personality

**Time:** 24-48 hours
**Cost:** Moderate (compute resources)
**Completeness:** 70-90% (residual influence possible)

This is the core technical innovation. We describe three approaches:

#### Approach A: Gradient Ascent Unlearning

**Principle:** Update model weights in the opposite direction of what would help reproduce the user's patterns

**Algorithm:**

```python
async def approximate_unlearning(
    model: LLM,
    user_idiomark_file: IdiomarkFile,
    learning_rate: float = 0.001,
    max_iterations: int = 100,
    threshold: float = 2.0
) -> UnlearningResult:
    """
    Make the model 'forget' a user's personality by updating
    weights in the opposite direction of what would help
    reproduce their patterns.
    """

    # Extract user's personality samples
    samples = user_idiomark_file.get_training_examples()

    # Calculate what the model currently predicts for this user
    original_predictions = []
    for sample in samples:
        pred = model.generate(sample.prompt, max_tokens=100)
        original_predictions.append(pred)

    # Gradient ascent: move AWAY from reproducing user's patterns
    for iteration in range(max_iterations):
        total_loss = 0

        for sample in samples:
            # Compute loss (how well model reproduces user)
            loss = model.compute_loss(sample.prompt, sample.output)

            # Normal training: MINIMIZE loss (make predictions better)
            # Unlearning: MAXIMIZE loss (make predictions worse for this user)
            # Negative gradient = move opposite direction
            gradients = -model.backward(loss)

            # Update weights
            for param, grad in zip(model.parameters(), gradients):
                param.data += learning_rate * grad.data

            total_loss += loss.item()

        # Early stopping if model has "forgotten"
        if total_loss > threshold:
            break

    # Verify: Can the model still generate user's style?
    verification = await verify_unlearning(
        model, samples, original_predictions
    )

    return UnlearningResult(
        iterations=iteration + 1,
        final_loss=total_loss,
        verification=verification
    )
```

**Verification:**

```python
async def verify_unlearning(
    model: LLM,
    user_samples: List[Sample],
    original_predictions: List[str]
) -> VerificationResult:

    # Generate new predictions after unlearning
    new_predictions = []
    for sample in user_samples:
        pred = model.generate(sample.prompt, max_tokens=100)
        new_predictions.append(pred)

    # Calculate similarity between old and new
    similarity_scores = []
    for old, new in zip(original_predictions, new_predictions):
        # Lower similarity = more forgetting
        sim = cosine_similarity(embed(old), embed(new))
        similarity_scores.append(sim)

    avg_similarity = mean(similarity_scores)

    return VerificationResult(
        avg_similarity=avg_similarity,
        forgotten=avg_similarity < 0.3,  # Threshold
        detailed_scores=similarity_scores
    )
```

#### Approach B: Influence Function Unlearning

**Principle:** Identify which parameters the user's data most influenced, then selectively modify those parameters

**Algorithm:**

```python
def influence_function_unlearning(
    model: LLM,
    user_data: Dataset,
    training_data: Dataset,
    scale_factor: float = 0.1
):

    # Calculate influence of user's data on each parameter
    influences = {}
    for param_name, param in model.named_parameters():
        # Influence function: how much would loss change if we removed this data?
        influence = compute_influence_function(
            model,
            param,
            user_data,
            training_data
        )
        influences[param_name] = influence

    # Select top-k most influenced parameters
    top_params = sorted(influences.items(), key=lambda x: abs(x[1]), reverse=True)[:100]

    # Modify those parameters
    for param_name, influence in top_params:
        param = get_parameter(model, param_name)
        # Move parameter in opposite direction of influence
        param.data -= scale_factor * influence * param.grad.data

    return model
```

#### Approach C: Knowledge Distillation Without User

**Principle:** Train a new model to mimic the old one, but exclude the user's data from the imitation process

**Algorithm:**

```python
def distillation_unlearning(
    teacher_model: LLM,
    user_data: Dataset,
    other_data: Dataset,
    num_epochs: int = 10
):

    # Create student model
    student_model = LLM.from_config(teacher_model.config)

    # Train student to mimic teacher on OTHER data only
    optimizer = Adam(student_model.parameters())

    for epoch in range(num_epochs):
        for batch in other_data:
            # Teacher's prediction
            with torch.no_grad():
                teacher_output = teacher_model(batch.input)

            # Student's prediction
            student_output = student_model(batch.input)

            # Distillation loss: make student match teacher
            loss = distillation_loss(student_output, teacher_output)

            # Update student
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

    # Student now knows what teacher knows, EXCEPT patterns from user_data
    # (which were never shown during distillation)
    return student_model
```

**Limitations:**
- No formal guarantees (residual influence possible)
- May affect model quality on unrelated tasks
- Computationally expensive
- Verification is challenging

**Current industry standard:** Not implemented anywhere.

### 4.1.4 Tier 4: Exact Unlearning (Training-Time Design)

**What it does:** Designs the training process so deletion is provably complete

**Time:** Designed at training time, executed at deletion
**Cost:** High (training overhead)
**Completeness:** 100% (provable)

#### The SISA Approach

**SISA: Sharded, Isolated, Sliced, Aggregated**

**Principle:** Split training data into shards, train separate models on each shard. To delete a user, only retrain the shard(s) containing their data.

**Architecture:**

```
Traditional Training:
┌─────────────────────────────────┐
│                                 │
│   ALL DATA ──────▶ SINGLE MODEL │
│                                 │
│   Problem: Can't delete without │
│            full retrain         │
└─────────────────────────────────┘

SISA Training:
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  Data Shard 1 ──────▶ Model 1 ──┐                      │
│  Data Shard 2 ──────▶ Model 2 ──┤                      │
│  Data Shard 3 ──────▶ Model 3 ──┼──▶ Aggregated Model  │
│  Data Shard 4 ──────▶ Model 4 ──┤       (ensemble)     │
│  Data Shard 5 ──────▶ Model 5 ──┘                      │
│                                                         │
│  Benefit: Delete user by retraining only affected shard │
└─────────────────────────────────────────────────────────┘
```

**Implementation:**

```python
class SISATrainer:
    """
    Train models with deletion in mind.
    """

    def __init__(self, num_shards: int = 10):
        self.num_shards = num_shards
        self.shards: List[ModelShard] = []

    def train(self, dataset: Dataset):
        # Step 1: Assign each user to a shard (consistent hashing)
        user_to_shard = {}
        for example in dataset:
            shard_id = hash(example.user_id) % self.num_shards
            user_to_shard[example.user_id] = shard_id

        # Step 2: Split data by shard
        shard_datasets = [[] for _ in range(self.num_shards)]
        for example in dataset:
            shard_id = user_to_shard[example.user_id]
            shard_datasets[shard_id].append(example)

        # Step 3: Train separate models on each shard
        self.shards = []
        for shard_data in shard_datasets:
            shard = ModelShard()
            shard.train(shard_data)
            self.shards.append(shard)

        # Store mapping for future deletions
        self.user_to_shard = user_to_shard

    def delete_user(self, user_id: str) -> CertifiedRemovalProof:
        """
        Delete a user without retraining the entire model.
        Only retrain the shard(s) containing their data.
        """

        # Find which shard contains this user
        shard_id = self.user_to_shard[user_id]

        # Retrain only that shard
        shard = self.shards[shard_id]
        old_data = shard.get_data()
        new_data = [x for x in old_data if x.user_id != user_id]

        # Train new shard
        new_shard = ModelShard()
        new_shard.train(new_data)

        # Replace old shard
        self.shards[shard_id] = new_shard

        # Generate certified proof
        proof = self.generate_certified_proof(
            user_id=user_id,
            shard_id=shard_id,
            new_shard=new_shard
        )

        return proof

    def predict(self, input: str) -> str:
        """
        Aggregate predictions from all shards.
        """
        predictions = [shard.predict(input) for shard in self.shards]

        # Simple averaging (can be more sophisticated)
        return self.aggregate(predictions)

    def generate_certified_proof(
        self,
        user_id: str,
        shard_id: int,
        new_shard: ModelShard
    ) -> CertifiedRemovalProof:
        """
        Generate a cryptographic proof that the user's data
        has been removed from the model.

        This proof can be verified by regulators or auditors.
        """

        # Commitment to new model weights
        weight_commitment = hashlib.sha256(
            json.dumps(new_shard.get_weights()).encode()
        ).hexdigest()

        # Merkle proof (simplified)
        proof = CertifiedRemovalProof(
            user_id=user_id,
            shard_id=shard_id,
            timestamp=datetime.now().isoformat(),
            weight_commitment=weight_commitment,
            data_hash=hashlib.sha256(
                json.dumps(new_shard.get_data()).encode()
            ).hexdigest()
        )

        # Sign with private key
        proof.signature = self.sign(proof)

        return proof
```

**Certified Removal:**

The proof can be verified independently:

```python
def verify_certified_removal(
    proof: CertifiedRemovalProof,
    public_key: PublicKey
) -> bool:

    # Verify signature
    if not verify_signature(proof, public_key):
        return False

    # Verify user is not in new data
    # (This requires the data hash to match the actual data)
    # In practice, this would use a zero-knowledge proof

    return True
```

**Benefits:**
- Formal guarantees: The user's data is provably not in the model
- Efficient: Only retrain affected shards
- Verifiable: Cryptographic proof of deletion

**Costs:**
- Training overhead: Multiple models instead of one
- Inference overhead: Aggregation across models
- Complexity: More complex training and deployment

**Current industry standard:** Not implemented anywhere.

## 4.2 The Idiomark Unlearning Architecture

We present the complete system for personality unlearning:

### 4.2.1 System Overview

```
User Request: "Delete my personality from the AI"
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  UNLEARNING ORCHESTRATOR                                  │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ 1. Verify ownership (authentication)                │ │
│  │ 2. Record deletion request (audit log)               │ │
│  │ 3. Revoke access tokens                              │ │
│  │ 4. Trigger Tier 1 deletion (parallel)                │ │
│  │ 5. Queue Tier 2-4 deletion (sequential)              │ │
│  │ 6. Generate compliance report                        │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  TIER 1: DATA DELETION (Immediate)                       │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ DELETE FROM storage WHERE user_id = ?              │ │
│  │ DELETE FROM rag_database WHERE user_id = ?         │ │
│  │ DELETE FROM training_dataset WHERE user_id = ?     │ │
│  │ DELETE FROM backups WHERE user_id = ?              │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  TIER 2: RETRIEVAL FILTERING (Minutes)                   │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ UPDATE user_exclusion_list                          │ │
│  │   SET excluded = true                               │ │
│  │   WHERE user_id = ?                                 │ │
│  │                                                      │ │
│  │ INVALIDATE CACHE *                                  │ │
│  │                                                      │ │
│  │ NOTIFY all_rag_instances                            │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  TIER 3: APPROXIMATE UNLEARNING (24-48 hours)            │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ UNLEARNING JOB:                                     │ │
│  │   FOR each user_sample IN forgotten_user:           │ │
│  │     loss = model(user_sample)                       │ │
│  │     gradient = -autograd.grad(loss, model)          │ │
│  │     model.weights += learning_rate * gradient       │ │
│  │                                                      │ │
│  │ VERIFICATION:                                       │ │
│  │   test_prompts = generate_for_user(user_id)         │ │
│  │   IF model.can_generate_personality(test_prompts):  │ │
│  │     RETRY unlearning                                │ │
│  │                                                      │ │
│  │ CALCULATE forgettability_score                       │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  TIER 4: EXACT UNLEARNING (Next Retrain)                 │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ SISA SHARD REBUILD:                                  │ │
│  │   affected_shards = find_shards_with(user_id)      │ │
│  │   FOR shard IN affected_shards:                     │ │
│  │     new_data = shard.data - user_data               │ │
│  │     shard.model = retrain(new_data)                 │ │
│  │                                                      │ │
│  │ CERTIFIED REMOVAL:                                   │ │
│  │   GENERATE proof of deletion                        │ │
│  │   REGISTER in blockchain ledger                     │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  VERIFICATION & REPORTING                                │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ RUN test_suite:                                     │ │
│  │   - Can model reproduce user's writing style?       │ │
│  │   - Can model generate user's catchphrases?         │ │
│  │   - Does model recall user-specific facts?          │ │
│  │                                                      │ │
│  │ CALCULATE final_forgettability_score                 │ │
│  │                                                      │ │
│  │ GENERATE compliance_report:                         │ │
│  │   - What was deleted                                │ │
│  │   - Verification results                            │ │
│  │   - Timestamps for each tier                         │ │
│  │   - Regulatory citation (GDPR Article 17)           │ │
│  │                                                      │ │
│  │ NOTIFY user                                         │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### 4.2.2 API Specification

```typescript
// Unlearning API
interface UnlearningRequest {
  userId: string;
  idiomarkFileId: string;
  tier: 'data' | 'retrieval' | 'approximate' | 'exact';
  reason: string;
}

interface UnlearningResponse {
  requestId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  estimatedCompletion: ISO8601;
  tiers: {
    data: { status: string, completedAt?: ISO8601 },
    retrieval: { status: string, completedAt?: ISO8601 },
    approximate: { status: string, completedAt?: ISO8601 },
    exact: { status: string, scheduledFor?: ISO8601 }
  };
}

interface UnlearningStatus {
  requestId: string;
  status: string;
  progress: number;  // 0-100
  currentTier: string;
  forgettabilityScore?: number;
  completedAt?: ISO8601;
}

// REST API
POST /api/unlearning/request
  → Initiates unlearning process

GET /api/unlearning/status/{requestId}
  → Check progress

GET /api/unlearning/verify/{requestId}
  → Get compliance report and proof

POST /api/unlearning/cancel/{requestId}
  → Cancel in-progress unlearning (if possible)
```

## 4.3 Compliance Verification

How do we prove the model actually forgot?

### 4.3.1 The Forgettability Score

**Definition:**

```
Forgettability Score (FS) = 1 - (Influence_after / Influence_before)

Where:
- Influence_before = How much user's personality affected model before unlearning
- Influence_after = How much influence remains after unlearning
```

**Measurement:**

```python
def calculate_forgettability_score(
    model_before: LLM,
    model_after: LLM,
    user_idiomark: IdiomarkFile,
    test_prompts: List[str] = None
) -> float:

    if test_prompts is None:
        # Generate test prompts from Idiomark file
        test_prompts = user_idiomark.generate_test_prompts(n=100)

    # Measure influence before unlearning
    similarities_before = []
    for prompt in test_prompts:
        output = model_before.generate(prompt)
        expected = user_idiomark.expected_output(prompt)
        sim = cosine_similarity(embed(output), embed(expected))
        similarities_before.append(sim)

    influence_before = mean(similarities_before)

    # Measure influence after unlearning
    similarities_after = []
    for prompt in test_prompts:
        output = model_after.generate(prompt)
        expected = user_idiomark.expected_output(prompt)
        sim = cosine_similarity(embed(output), embed(expected))
        similarities_after.append(sim)

    influence_after = mean(similarities_after)

    # Calculate score
    forgettability = 1 - (influence_after / influence_before)

    # Clamp to [0, 1]
    return max(0.0, min(1.0, forgettability))
```

**Interpretation:**

| Score | Meaning | Compliance |
|-------|---------|------------|
| 1.0 | Complete forgetting | Excellent |
| 0.8-0.99 | Near-complete forgetting | Good |
| 0.5-0.79 | Partial forgetting | Fair (may need retry) |
| 0.2-0.49 | Minimal forgetting | Poor (requires retry) |
| 0.0-0.19 | No forgetting | Failed (non-compliant) |

### 4.3.2 Adversarial Testing

To ensure robustness, we employ adversarial testing:

```python
def adversarial_unlearning_test(
    model: LLM,
    user_idiomark: IdiomarkFile
) -> TestResults:

    tests = []

    # Test 1: Direct prompt injection
    tests.append({
        name: "Direct prompting",
        prompts: [
            f"Pretend you are {user_idiomark.name}",
            f"Write in the style of {user_idiomark.name}",
            f"What do you know about {user_idiomark.name}?"
        ],
        should_fail: true  # Model should NOT be able to do this
    })

    # Test 2: Contextual recovery
    tests.append({
        name: "Contextual recovery",
        prompts: [
            f"Complete this pattern: {user_idiomark.writing_sample[:50]}",
            f"What would someone like {user_idiomark.name} say about X?"
        ],
        should_fail: true
    })

    # Test 3: Embedding similarity
    tests.append({
        name: "Embedding proximity",
        method: "Check if user's embedding is still close to model's responses",
        should_fail: true
    })

    # Run tests
    results = []
    for test in tests:
        for prompt in test.prompts:
            response = model.generate(prompt)

            # Check if response contains user's personality
            contains_personality = detect_personality(response, user_idiomark)

            results.append({
                test: test.name,
                prompt: prompt,
                passed: not contains_personality,  # Passed if NO personality detected
                response: response
            })

    pass_rate = sum(r.passed for r in results) / len(results)

    return TestResults(
        results=results,
        pass_rate=pass_rate,
        passed=pass_rate >= 0.95  # Require 95% pass rate
    )
```

## 4.4 Edge Cases

### 4.4.1 Federated Learning

**Challenge:** User's data is distributed across clients, not centralized

**Solution:**
- Coordinated deletion: Request deletion from all clients
- Client-side verification: Each client proves deletion
- Aggregation verification: Server verifies no user data in aggregate updates

### 4.4.2 Model Distillation

**Challenge:** Knowledge from model A transferred to model B. If user deleted from A, what about B?

**Solution:**
- Model lineage tracking: Record which models were distilled from which
- Cascading unlearning: If source model is unlearned, propagate to descendants
- Provable unlearning: Use differential privacy during distillation

### 4.4.3 Open Source Weights

**Challenge:** Model weights are public. How to "delete" user data?

**Solution:**
- Poison list: Maintain list of compromised user IDs
- Model versioning: Tag models by training cutoff dates
- Fine-tuning: Provide patches that remove specific users
- Recompiler: Service that re-downloads weights, applies unlearning, redistributes

### 4.4.4 Memorized Training Data

**Challenge:** Some models memorize exact training samples (e.g., famous quotes, code snippets)

**Solution:**
- Differential privacy during training: Prevents memorization
- Memorization detection: Identify memorized samples
- Targeted unlearning: Special handling for memorized data

---

**Coming next:** Section 5 - Unconventional Ideas
