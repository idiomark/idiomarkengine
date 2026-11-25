---
source: docs/research/sections/04-technical-framework.md
era: "unknown"
words: 707
split: extraction
normalized_by: eval-corpus/corpus-prep.mjs
---
4. THE TECHNICAL FRAMEWORK

This section presents the complete technical architecture for personality unlearning. We describe a multi-tier system that enables verifiable deletion of personality data from AI systems.

4.1 The Unlearning Taxonomy

We classify unlearning approaches into four tiers, each with increasing complexity and completeness:

4.1.1 Tier 1: Data-Level Deletion (Immediate)

**What it does:** Deletes personality data from storage systems

**Time:** Seconds to minutes
**Cost:** Negligible
**Completeness:** 100% for data-at-rest

**Operations:**

**Limitations:**
Does not affect the trained model
Model retains learned patterns from the deleted data
Sufficient for systems that only use retrieval (RAG), not for trained models

**Current industry standard:** Most AI companies stop here.

4.1.2 Tier 2: Retrieval-Level Filtering (Runtime)

**What it does:** Prevents the model from accessing personality data at inference time

**Time:** Minutes to hours
**Cost:** Minimal (runtime overhead)
**Completeness:** 95% for retrieval-augmented systems

**Operations:**

**Implementation in retrieval:**

**Limitations:**
Only works for retrieval-augmented systems
Does not address knowledge in the base model
Model may still "know" the user's personality from training

**Current industry standard:** Rarely implemented.

4.1.3 Tier 3: Approximate Unlearning (Post-Training)

**What it does:** Modifies the model to reduce its ability to reproduce the user's personality

**Time:** 24-48 hours
**Cost:** Moderate (compute resources)
**Completeness:** 70-90% (residual influence possible)

This is the core technical innovation. We describe three approaches:

Approach A: Gradient Ascent Unlearning

**Principle:** Update model weights in the opposite direction of what would help reproduce the user's patterns

**Algorithm:**

**Verification:**

Approach B: Influence Function Unlearning

**Principle:** Identify which parameters the user's data most influenced, then selectively modify those parameters

**Algorithm:**

Approach C: Knowledge Distillation Without User

**Principle:** Train a new model to mimic the old one, but exclude the user's data from the imitation process

**Algorithm:**

**Limitations:**
No formal guarantees (residual influence possible)
May affect model quality on unrelated tasks
Computationally expensive
Verification is challenging

**Current industry standard:** Not implemented anywhere.

4.1.4 Tier 4: Exact Unlearning (Training-Time Design)

**What it does:** Designs the training process so deletion is provably complete

**Time:** Designed at training time, executed at deletion
**Cost:** High (training overhead)
**Completeness:** 100% (provable)

The SISA Approach

**SISA: Sharded, Isolated, Sliced, Aggregated**

**Principle:** Split training data into shards, train separate models on each shard. To delete a user, only retrain the shard(s) containing their data.

**Architecture:**

**Implementation:**

**Certified Removal:**

The proof can be verified independently:

**Benefits:**
Formal guarantees: The user's data is provably not in the model
Efficient: Only retrain affected shards
Verifiable: Cryptographic proof of deletion

**Costs:**
Training overhead: Multiple models instead of one
Inference overhead: Aggregation across models
Complexity: More complex training and deployment

**Current industry standard:** Not implemented anywhere.

4.2 The Idiomark Unlearning Architecture

We present the complete system for personality unlearning:

4.2.1 System Overview

4.2.2 API Specification

4.3 Compliance Verification

How do we prove the model actually forgot?

4.3.1 The Forgettability Score

**Definition:**

**Measurement:**

**Interpretation:**

| Score | Meaning | Compliance |
|-------|---------|------------|
| 1.0 | Complete forgetting | Excellent |
| 0.8-0.99 | Near-complete forgetting | Good |
| 0.5-0.79 | Partial forgetting | Fair (may need retry) |
| 0.2-0.49 | Minimal forgetting | Poor (requires retry) |
| 0.0-0.19 | No forgetting | Failed (non-compliant) |

4.3.2 Adversarial Testing

To ensure robustness, we employ adversarial testing:

4.4 Edge Cases

4.4.1 Federated Learning

**Challenge:** User's data is distributed across clients, not centralized

**Solution:**
Coordinated deletion: Request deletion from all clients
Client-side verification: Each client proves deletion
Aggregation verification: Server verifies no user data in aggregate updates

4.4.2 Model Distillation

**Challenge:** Knowledge from model A transferred to model B. If user deleted from A, what about B?

**Solution:**
Model lineage tracking: Record which models were distilled from which
Cascading unlearning: If source model is unlearned, propagate to descendants
Provable unlearning: Use differential privacy during distillation

4.4.3 Open Source Weights

**Challenge:** Model weights are public. How to "delete" user data?

**Solution:**
Poison list: Maintain list of compromised user IDs
Model versioning: Tag models by training cutoff dates
Fine-tuning: Provide patches that remove specific users
Recompiler: Service that re-downloads weights, applies unlearning, redistributes

4.4.4 Memorized Training Data

**Challenge:** Some models memorize exact training samples (e.g., famous quotes, code snippets)

**Solution:**
Differential privacy during training: Prevents memorization
Memorization detection: Identify memorized samples
Targeted unlearning: Special handling for memorized data

---

**Coming next:** Section 5 - Unconventional Ideas
