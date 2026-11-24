/**
 * POST /api/demo
 *
 * Creates a demo job for testing the results page
 */

import { NextRequest, NextResponse } from 'next/server'
import { jobStorage } from '@/lib/job-storage'

// Demo Idiomark file for testing
const demoIdiomarkFile = {
  idiomark: "1.0.0",
  id: "idiomark_demo_example",
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  metadata: {
    entity: {
      name: "Demo Developer",
      type: "human" as const,
      sources: ["github", "twitter", "reddit"]
    },
    extraction: {
      date: new Date().toISOString(),
      sample_size: 2500,
      timeframe: {
        from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        to: new Date().toISOString()
      }
    },
    validator: "idiomark-validator@1.0.0"
  },
  personality: {
    voice: {
      tone: {
        primary: "casual",
        secondary: "humorous",
        confidence: 0.87
      },
      formality: 0.25,
      humor: 0.75,
      sarcasm: 0.55,
      enthusiasm: 0.82,
      directness: 0.65
    },
    patterns: {
      sentence_length: {
        mean: 11.8,
        stddev: 4.5
      },
      paragraph_length: {
        mean: 1.8,
        stddev: 1.1
      },
      emoji_usage: {
        frequency: "high" as const,
        top_emojis: ["🚀", "💻", "🔥", "✨", "👀"],
        position: "end" as const
      },
      punctuation: {
        exclamation_frequency: 0.18,
        question_frequency: 0.12,
        ellipsis_usage: "low" as const
      },
      capitalization: {
        all_caps_frequency: 0.03,
        random_caps: false
      }
    },
    domains: [
      {
        name: "javascript",
        confidence: 0.95,
        evidence: ["technical_terms", "code_blocks", "project_mentions"]
      },
      {
        name: "typescript",
        confidence: 0.89,
        evidence: ["type_annotations", "ts_specific_syntax"]
      },
      {
        name: "react",
        confidence: 0.86,
        evidence: ["hooks_usage", "jsx_syntax", "component_patterns"]
      },
      {
        name: "web_development",
        confidence: 0.92,
        evidence: ["frontend_terminology", "framework_knowledge"]
      },
      {
        name: "ai",
        confidence: 0.71,
        evidence: ["llm_discussions", "prompt_engineering_topics"]
      },
      {
        name: "open_source",
        confidence: 0.84,
        evidence: ["repo_activity", "community_contributions"]
      }
    ],
    values: [
      {
        name: "open_source",
        sentiment: "positive" as const,
        confidence: 0.94
      },
      {
        name: "developer_experience",
        sentiment: "positive" as const,
        confidence: 0.88
      },
      {
        name: "type_safety",
        sentiment: "positive" as const,
        confidence: 0.82
      },
      {
        name: "simplicity",
        sentiment: "positive" as const,
        confidence: 0.79
      },
      {
        name: "over_engineering",
        sentiment: "negative" as const,
        confidence: 0.71
      },
      {
        name: "monolithic_architecture",
        sentiment: "negative" as const,
        confidence: 0.64
      }
    ],
    knowledge: {
      frequent_terms: [
        "component",
        "hook",
        "state",
        "async",
        "promise",
        "interface",
        "type",
        "function",
        "import",
        "export"
      ],
      mentions: {
        people: ["@dan_abramov", "@sebastienlorber", "@leeerob"],
        projects: ["react", "nextjs", "typescript", "tailwindcss", "vite"],
        organizations: ["vercel", "facebook", "microsoft", "google"]
      },
      topics: {
        primary: ["frontend", "react", "typescript", "web_development"],
        secondary: ["ai", "tooling", "developer_tools"]
      }
    }
  },
  signature: "sha256:a1b2c3d4e5f6..."
}

export async function POST(request: NextRequest) {
  // Create a demo job
  const job = jobStorage.createJob({
    platforms: ['github', 'twitter', 'reddit'],
    sampleSize: 2500,
    filename: 'demo.idiomark'
  })

  // Simulate processing: complete it after a delay
  setTimeout(() => {
    jobStorage.update(job.id, {
      status: 'completed',
      result: demoIdiomarkFile
    })
  }, 3000)

  return NextResponse.json({
    jobId: job.id,
    status: 'processing',
    message: 'Demo job created. Visit /results/' + job.id + ' to see results.'
  })
}

export async function GET() {
  return NextResponse.json({
    message: 'POST to this endpoint to create a demo job for testing',
    usage: 'POST /api/demo',
    then: 'Visit /results/{jobId} to see the results page'
  })
}
