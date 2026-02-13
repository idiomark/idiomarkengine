'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PersonalityRadar } from './personality-radar'

interface ResultData {
  personality: any
  fun: { roast: string; facts: string[] }
  exports: { tavern_card: any; pcp_file: any; system_prompt: string; markdown: string }
}

export function ResultDisplay({ data }: { data: ResultData }) {
  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-10">
      {/* Fun Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>The Verdict</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data.fun.roast}</p>
            <ul className="mt-4 space-y-2">
              {data.fun.facts.map((fact, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span>💡</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>

      {/* Personality Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Your Personality Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <PersonalityRadar personality={data.personality} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Exports */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Download / Export</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="tavern">
              <TabsList className="w-full">
                <TabsTrigger value="tavern">Silly Tavern Card</TabsTrigger>
                <TabsTrigger value="pcp">PCP File</TabsTrigger>
                <TabsTrigger value="prompt">System Prompt</TabsTrigger>
                <TabsTrigger value="markdown">Markdown</TabsTrigger>
              </TabsList>

              <TabsContent value="tavern" className="space-y-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Primary export format. Contains PCP data in extensions field for full compatibility.
                </p>
                <Button onClick={() => downloadFile('character.json', JSON.stringify(data.exports.tavern_card))}>
                  Download Card
                </Button>
                <Button variant="outline" onClick={() => copyToClipboard(JSON.stringify(data.exports.tavern_card))}>
                  Copy to Clipboard
                </Button>
              </TabsContent>

              <TabsContent value="pcp" className="space-y-4">
                <Button onClick={() => downloadFile('personality.pcp.json', JSON.stringify(data.exports.pcp_file))}>
                  Download PCP File
                </Button>
              </TabsContent>

              <TabsContent value="prompt" className="space-y-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Paste this into Cursor, VS Code extensions, or any AI tool that accepts custom instructions.
                </p>
                <label htmlFor="system-prompt" className="sr-only">System Prompt</label>
                <textarea
                  id="system-prompt"
                  className="w-full h-64 p-4 font-mono text-sm"
                  readOnly
                  value={data.exports.system_prompt}
                />
                <Button onClick={() => copyToClipboard(data.exports.system_prompt)}>
                  Copy to Clipboard
                </Button>
              </TabsContent>

              <TabsContent value="markdown" className="space-y-4">
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                  {data.exports.markdown}
                </pre>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>

      {/* Create Another */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center">
          <Button variant="outline" onClick={() => window.location.href = '/'}>
            Create Another Profile
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
