/**
 * Behavioral Feedback Loop
 *
 * Collects user feedback and adjusts preferences for improved matching
 */

import { v4 as uuidv4 } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Input for collecting feedback
 */
export interface FeedbackInput {
  human_idiomark_id: string;
  robot_id?: string;
  interaction_id?: string;
  rating?: number;
  aspects?: Record<string, 'poor' | 'fair' | 'good' | 'excellent'>;
  would_recommend?: boolean;
  comments?: string;
}

/**
 * Implicit feedback signals
 */
export interface ImplicitFeedbackSignals {
  human_idiomark_id: string;
  robot_id?: string;
  session_duration_seconds?: number;
  returned_within_24h?: boolean;
  task_completed?: boolean;
  abandoned?: boolean;
  interaction_count?: number;
}

/**
 * Collected feedback
 */
export interface CollectedFeedback {
  feedback_id: string;
  timestamp: string;
  human_idiomark_id: string;
  robot_id?: string;
  interaction_id?: string;
  feedback_type: 'explicit' | 'implicit';
  rating?: number;
  aspects?: Record<string, string>;
  would_recommend?: boolean;
  comments?: string;
  behavioral_signals?: ImplicitFeedbackSignals;
  implicit_satisfaction?: number;
}

/**
 * Suggested preference adjustment
 */
export interface PreferenceAdjustment {
  field: string;
  direction: 'increase' | 'decrease' | 'maintain';
  magnitude: number;
  confidence: number;
  reason: string;
}

/**
 * Result of processing feedback
 */
export interface ProcessResult {
  processed: boolean;
  timestamp: string;
  adjustments: PreferenceAdjustment[];
  matching_impact?: {
    robot_penalties: string[];
    robot_bonuses: string[];
  };
}

/**
 * Matching weights for robot matching integration
 */
export interface MatchingWeights {
  robot_penalties: string[];
  robot_bonuses: string[];
  aspect_weights: Record<string, number>;
}

/**
 * Feedback history summary
 */
export interface FeedbackHistory {
  total_feedback_count: number;
  average_rating: number;
  by_robot: Record<string, { count: number; avg_rating: number }>;
}

// ============================================================================
// FEEDBACK COLLECTOR
// ============================================================================

/**
 * Collects explicit and implicit feedback from users
 */
export class FeedbackCollector {
  /**
   * Collect explicit feedback
   */
  collect(input: FeedbackInput): CollectedFeedback {
    return {
      feedback_id: uuidv4(),
      timestamp: new Date().toISOString(),
      human_idiomark_id: input.human_idiomark_id,
      robot_id: input.robot_id,
      interaction_id: input.interaction_id,
      feedback_type: 'explicit',
      rating: input.rating,
      aspects: input.aspects,
      would_recommend: input.would_recommend,
      comments: input.comments
    };
  }

  /**
   * Collect implicit feedback from behavioral signals
   */
  collectImplicit(signals: ImplicitFeedbackSignals): CollectedFeedback {
    // Calculate implicit satisfaction from signals
    let satisfaction = 0.5; // Start neutral

    // Positive signals
    if (signals.task_completed) satisfaction += 0.2;
    if (signals.returned_within_24h) satisfaction += 0.15;
    if (signals.session_duration_seconds && signals.session_duration_seconds > 60) {
      satisfaction += 0.1;
    }
    if (signals.interaction_count && signals.interaction_count > 1) {
      satisfaction += 0.05;
    }

    // Negative signals
    if (signals.abandoned) satisfaction -= 0.3;
    if (signals.session_duration_seconds && signals.session_duration_seconds < 30) {
      satisfaction -= 0.1;
    }

    // Clamp to 0-1
    satisfaction = Math.max(0, Math.min(1, satisfaction));

    return {
      feedback_id: uuidv4(),
      timestamp: new Date().toISOString(),
      human_idiomark_id: signals.human_idiomark_id,
      robot_id: signals.robot_id,
      feedback_type: 'implicit',
      behavioral_signals: signals,
      implicit_satisfaction: satisfaction
    };
  }
}

// ============================================================================
// PREFERENCE ADJUSTER
// ============================================================================

/**
 * Suggests preference adjustments based on feedback
 */
export class PreferenceAdjuster {
  private feedbackHistory: Map<string, CollectedFeedback[]> = new Map();

  /**
   * Suggest preference adjustments from feedback
   */
  suggestAdjustments(feedback: CollectedFeedback): PreferenceAdjustment[] {
    const adjustments: PreferenceAdjustment[] = [];

    // Track feedback history for consistency calculation
    const humanId = feedback.human_idiomark_id;
    if (!this.feedbackHistory.has(humanId)) {
      this.feedbackHistory.set(humanId, []);
    }
    this.feedbackHistory.get(humanId)!.push(feedback);

    // Process explicit rating
    if (feedback.rating !== undefined) {
      const ratingAdjustment = this.adjustFromRating(feedback.rating);
      adjustments.push({
        field: 'overall_satisfaction',
        direction: ratingAdjustment.direction,
        magnitude: ratingAdjustment.magnitude,
        confidence: this.calculateConfidence(humanId, 'overall'),
        reason: `Based on rating of ${feedback.rating}/5`
      });
    }

    // Process aspects
    if (feedback.aspects) {
      for (const [aspect, value] of Object.entries(feedback.aspects)) {
        const adjustment = this.adjustFromAspect(aspect, value, feedback.human_idiomark_id);
        adjustments.push(adjustment);
      }
    }

    // Process would_recommend
    if (feedback.would_recommend !== undefined) {
      adjustments.push({
        field: 'would_recommend',
        direction: feedback.would_recommend ? 'increase' : 'decrease',
        magnitude: 0.2,
        confidence: 0.9,
        reason: feedback.would_recommend ? 'User would recommend' : 'User would not recommend'
      });
    }

    return adjustments;
  }

  /**
   * Get adjustment from rating
   */
  private adjustFromRating(rating: number): { direction: 'increase' | 'decrease' | 'maintain'; magnitude: number } {
    if (rating >= 4) {
      return { direction: 'increase', magnitude: (rating - 3) * 0.1 };
    } else if (rating <= 2) {
      return { direction: 'decrease', magnitude: (3 - rating) * 0.1 };
    }
    return { direction: 'maintain', magnitude: 0 };
  }

  /**
   * Get adjustment from aspect
   */
  private adjustFromAspect(
    aspect: string,
    value: string,
    humanId: string
  ): PreferenceAdjustment {
    const valueMap: Record<string, number> = {
      poor: -0.3,
      fair: -0.1,
      good: 0.1,
      excellent: 0.3
    };

    const magnitude = valueMap[value] || 0;
    const direction = magnitude > 0 ? 'increase' : magnitude < 0 ? 'decrease' : 'maintain';

    return {
      field: aspect,
      direction,
      magnitude: Math.abs(magnitude),
      confidence: this.calculateConfidence(humanId, aspect),
      reason: `Aspect rated as ${value}`
    };
  }

  /**
   * Calculate confidence based on feedback consistency
   */
  private calculateConfidence(humanId: string, field: string): number {
    const history = this.feedbackHistory.get(humanId) || [];
    if (history.length < 2) return 0.5;

    // Count consistent feedback for this field
    let consistentCount = 0;
    let totalCount = 0;

    for (const feedback of history) {
      if (field === 'overall' && feedback.rating !== undefined) {
        totalCount++;
        if (feedback.rating >= 4 || feedback.rating <= 2) consistentCount++;
      } else if (feedback.aspects && feedback.aspects[field]) {
        totalCount++;
        const value = feedback.aspects[field];
        if (value === 'excellent' || value === 'poor') consistentCount++;
      }
    }

    if (totalCount === 0) return 0.5;
    return Math.min(0.95, 0.3 + (consistentCount / totalCount) * 0.5 + history.length * 0.05);
  }
}

// ============================================================================
// FEEDBACK PROCESSOR
// ============================================================================

/**
 * Processes feedback and integrates with matching system
 */
export class FeedbackProcessor {
  private adjuster: PreferenceAdjuster;
  private processedFeedback: Map<string, CollectedFeedback[]> = new Map();
  private matchingWeights: Map<string, MatchingWeights> = new Map();

  constructor() {
    this.adjuster = new PreferenceAdjuster();
  }

  /**
   * Process feedback and return adjustments
   */
  async process(feedback: FeedbackInput | CollectedFeedback): Promise<ProcessResult> {
    const timestamp = new Date().toISOString();

    // Ensure we have a CollectedFeedback
    let collectedFeedback: CollectedFeedback;
    if ('feedback_id' in feedback) {
      collectedFeedback = feedback;
    } else {
      const collector = new FeedbackCollector();
      collectedFeedback = collector.collect(feedback);
    }

    // Store processed feedback
    const humanId = collectedFeedback.human_idiomark_id;
    if (!this.processedFeedback.has(humanId)) {
      this.processedFeedback.set(humanId, []);
    }
    this.processedFeedback.get(humanId)!.push(collectedFeedback);

    // Get adjustments
    const adjustments = this.adjuster.suggestAdjustments(collectedFeedback);

    // Update matching weights
    this.updateMatchingWeights(humanId, collectedFeedback, adjustments);

    // Calculate matching impact
    const weights = this.matchingWeights.get(humanId) || {
      robot_penalties: [],
      robot_bonuses: [],
      aspect_weights: {}
    };

    return {
      processed: true,
      timestamp,
      adjustments,
      matching_impact: {
        robot_penalties: weights.robot_penalties,
        robot_bonuses: weights.robot_bonuses
      }
    };
  }

  /**
   * Process a batch of feedback
   */
  async processBatch(
    feedbackBatch: Array<FeedbackInput | CollectedFeedback>
  ): Promise<{ processed: number; failed: number }> {
    let processed = 0;
    let failed = 0;

    for (const feedback of feedbackBatch) {
      try {
        await this.process(feedback);
        processed++;
      } catch {
        failed++;
      }
    }

    return { processed, failed };
  }

  /**
   * Get matching weights for a human
   */
  getMatchingWeights(humanIdiomarkId: string): MatchingWeights {
    return this.matchingWeights.get(humanIdiomarkId) || {
      robot_penalties: [],
      robot_bonuses: [],
      aspect_weights: {}
    };
  }

  /**
   * Get feedback history for a human
   */
  getFeedbackHistory(humanIdiomarkId: string): FeedbackHistory {
    const feedbacks = this.processedFeedback.get(humanIdiomarkId) || [];

    // Calculate average rating
    const ratings = feedbacks
      .filter(f => f.rating !== undefined)
      .map(f => f.rating!);
    const averageRating = ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;

    // Group by robot
    const byRobot: Record<string, { count: number; avg_rating: number }> = {};
    for (const feedback of feedbacks) {
      if (feedback.robot_id) {
        if (!byRobot[feedback.robot_id]) {
          byRobot[feedback.robot_id] = { count: 0, avg_rating: 0 };
        }
        byRobot[feedback.robot_id].count++;
        if (feedback.rating) {
          const current = byRobot[feedback.robot_id].avg_rating;
          const count = byRobot[feedback.robot_id].count;
          byRobot[feedback.robot_id].avg_rating =
            (current * (count - 1) + feedback.rating) / count;
        }
      }
    }

    return {
      total_feedback_count: feedbacks.length,
      average_rating: averageRating,
      by_robot: byRobot
    };
  }

  /**
   * Update matching weights based on feedback
   */
  private updateMatchingWeights(
    humanId: string,
    feedback: CollectedFeedback,
    adjustments: PreferenceAdjustment[]
  ): void {
    if (!this.matchingWeights.has(humanId)) {
      this.matchingWeights.set(humanId, {
        robot_penalties: [],
        robot_bonuses: [],
        aspect_weights: {}
      });
    }

    const weights = this.matchingWeights.get(humanId)!;

    // Update robot penalties/bonuses
    if (feedback.robot_id) {
      const robotId = feedback.robot_id;

      // Check if feedback is negative
      const isNegative = (feedback.rating && feedback.rating <= 2) ||
        (feedback.would_recommend === false) ||
        (feedback.implicit_satisfaction && feedback.implicit_satisfaction < 0.3);

      // Check if feedback is positive
      const isPositive = (feedback.rating && feedback.rating >= 4) ||
        (feedback.would_recommend === true) ||
        (feedback.implicit_satisfaction && feedback.implicit_satisfaction > 0.7);

      if (isNegative && !weights.robot_penalties.includes(robotId)) {
        weights.robot_penalties.push(robotId);
        // Remove from bonuses if there
        weights.robot_bonuses = weights.robot_bonuses.filter(id => id !== robotId);
      }

      if (isPositive && !weights.robot_bonuses.includes(robotId)) {
        weights.robot_bonuses.push(robotId);
        // Remove from penalties if there
        weights.robot_penalties = weights.robot_penalties.filter(id => id !== robotId);
      }
    }

    // Update aspect weights
    for (const adjustment of adjustments) {
      const current = weights.aspect_weights[adjustment.field] || 1.0;
      const delta = adjustment.direction === 'increase' ? adjustment.magnitude :
        adjustment.direction === 'decrease' ? -adjustment.magnitude : 0;
      weights.aspect_weights[adjustment.field] = Math.max(0.5, Math.min(1.5, current + delta));
    }
  }
}
