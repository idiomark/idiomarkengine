import { describe, it, expect } from 'vitest';
import {
  FeedbackCollector,
  PreferenceAdjuster,
  FeedbackProcessor,
  type FeedbackInput,
  type PreferenceAdjustment
} from '../feedback-loop';

describe('Feedback Loop', () => {
  describe('FeedbackCollector', () => {
    it('should collect explicit feedback', () => {
      const collector = new FeedbackCollector();

      const feedback = collector.collect({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        interaction_id: 'int-001',
        rating: 4,
        aspects: {
          communication: 'good',
          helpfulness: 'excellent'
        },
        would_recommend: true
      });

      expect(feedback.feedback_id).toBeDefined();
      expect(feedback.rating).toBe(4);
      expect(feedback.would_recommend).toBe(true);
    });

    it('should collect implicit feedback from behavior', () => {
      const collector = new FeedbackCollector();

      const feedback = collector.collectImplicit({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        session_duration_seconds: 600,
        returned_within_24h: true,
        task_completed: true,
        interaction_count: 5
      });

      expect(feedback.feedback_type).toBe('implicit');
      expect(feedback.behavioral_signals?.returned_within_24h).toBe(true);
    });

    it('should calculate implicit satisfaction from signals', () => {
      const collector = new FeedbackCollector();

      const feedback = collector.collectImplicit({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        session_duration_seconds: 300, // 5 min
        returned_within_24h: true,
        task_completed: true
      });

      // High satisfaction: completed task, returned, good duration
      expect(feedback.implicit_satisfaction).toBeGreaterThan(0.7);
    });

    it('should detect negative implicit feedback', () => {
      const collector = new FeedbackCollector();

      const feedback = collector.collectImplicit({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        session_duration_seconds: 10, // Very short
        task_completed: false,
        abandoned: true
      });

      expect(feedback.implicit_satisfaction).toBeLessThan(0.3);
    });
  });

  describe('PreferenceAdjuster', () => {
    it('should suggest preference adjustments from feedback', () => {
      const adjuster = new PreferenceAdjuster();

      const adjustments = adjuster.suggestAdjustments({
        feedback_id: 'fb-001',
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 2,
        aspects: {
          speed: 'poor',
          personalization: 'good'
        },
        comments: 'Too slow, but understood my preferences'
      });

      expect(adjustments.length).toBeGreaterThan(0);
      expect(adjustments.find(a => a.field === 'speed')).toBeDefined();
    });

    it('should increase weight for positive feedback', () => {
      const adjuster = new PreferenceAdjuster();

      const adjustments = adjuster.suggestAdjustments({
        feedback_id: 'fb-001',
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 5,
        aspects: {
          communication: 'excellent'
        },
        would_recommend: true
      });

      const commAdjust = adjustments.find(a => a.field === 'communication');
      expect(commAdjust?.direction).toBe('increase');
    });

    it('should decrease weight for negative feedback', () => {
      const adjuster = new PreferenceAdjuster();

      const adjustments = adjuster.suggestAdjustments({
        feedback_id: 'fb-001',
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 1,
        aspects: {
          helpfulness: 'poor'
        },
        would_recommend: false
      });

      const helpAdjust = adjustments.find(a => a.field === 'helpfulness');
      expect(helpAdjust?.direction).toBe('decrease');
    });

    it('should calculate confidence based on feedback consistency', () => {
      const adjuster = new PreferenceAdjuster();

      // First feedback
      adjuster.suggestAdjustments({
        feedback_id: 'fb-001',
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 5,
        aspects: { speed: 'excellent' }
      });

      // Second consistent feedback
      const adjustments = adjuster.suggestAdjustments({
        feedback_id: 'fb-002',
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 4,
        aspects: { speed: 'good' }
      });

      const speedAdjust = adjustments.find(a => a.field === 'speed');
      // Consistent feedback should increase confidence
      expect(speedAdjust?.confidence).toBeGreaterThan(0.5);
    });
  });

  describe('FeedbackProcessor', () => {
    it('should process feedback and return adjustments', async () => {
      const processor = new FeedbackProcessor();

      const result = await processor.process({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 3,
        aspects: {
          communication: 'good',
          speed: 'fair'
        },
        comments: 'Good communication but could be faster'
      });

      expect(result.processed).toBe(true);
      expect(result.adjustments).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });

    it('should integrate with robot matching', async () => {
      const processor = new FeedbackProcessor();

      // Process feedback
      await processor.process({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 1,
        would_recommend: false
      });

      // Get matching weights adjustment
      const weights = processor.getMatchingWeights('human-001');

      expect(weights).toBeDefined();
      // Robot with poor feedback should be penalized
      expect(weights.robot_penalties).toContain('robot-001');
    });

    it('should track feedback history', async () => {
      const processor = new FeedbackProcessor();

      await processor.process({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 4
      });

      await processor.process({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-002',
        rating: 5
      });

      const history = processor.getFeedbackHistory('human-001');

      expect(history.total_feedback_count).toBe(2);
      expect(history.average_rating).toBeCloseTo(4.5);
    });

    it('should handle batch processing', async () => {
      const processor = new FeedbackProcessor();

      const feedbackBatch = [
        { human_idiomark_id: 'human-001', robot_id: 'robot-001', rating: 4 },
        { human_idiomark_id: 'human-001', robot_id: 'robot-002', rating: 3 },
        { human_idiomark_id: 'human-002', robot_id: 'robot-001', rating: 5 }
      ];

      const results = await processor.processBatch(feedbackBatch);

      expect(results.processed).toBe(3);
      expect(results.failed).toBe(0);
    });
  });

  describe('Integration', () => {
    it('should create complete feedback loop', async () => {
      const collector = new FeedbackCollector();
      const adjuster = new PreferenceAdjuster();
      const processor = new FeedbackProcessor();

      // 1. Collect feedback
      const feedback = collector.collect({
        human_idiomark_id: 'human-001',
        robot_id: 'robot-001',
        rating: 4,
        aspects: { communication: 'good' }
      });

      // 2. Get adjustments
      const adjustments = adjuster.suggestAdjustments(feedback);

      // 3. Process for matching integration
      const result = await processor.process(feedback);

      expect(feedback.feedback_id).toBeDefined();
      expect(adjustments.length).toBeGreaterThan(0);
      expect(result.processed).toBe(true);
    });
  });
});
