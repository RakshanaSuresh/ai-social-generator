import { useState } from "react"
import axios from "axios"

function App() {
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [videoLoading, setVideoLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [videoUrl, setVideoUrl] = useState(null)

  const generateContent = async () => {
    if (!input.trim()) {
      alert("Please enter a topic or transcript.")
      return
    }

    setLoading(true)
    setResult(null)
    setVideoUrl(null)

    try {
      const response = await axios.post(
        "http://localhost:5000/api/generate",
        {
          topic: input
        }
      )

      setResult(response.data)
    } catch (error) {
      console.error(error)

      alert(
        error.response?.data?.error ||
        "Failed to generate content."
      )
    } finally {
      setLoading(false)
    }
  }

  const generateVideo = async () => {
    if (!input.trim()) {
      alert("Please enter a topic or transcript first.")
      return
    }

    setVideoLoading(true)
    setVideoUrl(null)

    try {
      const response = await axios.post(
        "http://localhost:5000/api/generate-video",
        {
          topic: input
        }
      )

      setVideoUrl(
        `http://localhost:5000${response.data.videoUrl}`
      )
    } catch (error) {
      console.error(error)

      alert(
        error.response?.data?.error ||
        "Failed to generate video."
      )
    } finally {
      setVideoLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-900 p-2 text-white">
              ✨
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              AI Social Media Content Generator
            </h1>
          </div>

          <p className="mt-3 text-slate-600">
            Turn one video or topic into a complete social-media
            publishing package.
          </p>
        </header>

        {/* Input */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">

          <label className="mb-2 block font-medium text-slate-700">
            Video transcript or topic
          </label>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-40 w-full resize-none rounded-lg border border-slate-300 p-4 outline-none focus:border-slate-900"
            placeholder="Example: A 10-minute tutorial on building a React dashboard with Tailwind CSS..."
          />

          <div className="mt-4 flex flex-wrap gap-3">

            <button
              onClick={generateContent}
              disabled={loading || videoLoading}
              className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Generating..." : "✨ Generate Package"}
            </button>

            <button
              onClick={generateVideo}
              disabled={videoLoading || loading}
              className="rounded-lg bg-purple-600 px-5 py-3 font-medium text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {videoLoading ? "🎬 Creating Video..." : "🎬 Generate Video"}
            </button>

            <button
              onClick={() =>
                setInput(
                  "A 10-minute tutorial on building a React dashboard with Tailwind CSS, covering component architecture, state management, and responsive design."
                )
              }
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
            >
              Try Demo
            </button>

          </div>
        </div>

        {/* Content Loading */}
        {loading && (
          <div className="mt-6 rounded-xl border bg-white p-6 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

            <p className="font-medium text-slate-700">
              AI is analyzing your content...
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Generating titles, captions, hashtags and SEO keywords
            </p>
          </div>
        )}

        {/* Video Loading */}
        {videoLoading && (
          <div className="mt-6 rounded-xl border bg-white p-6 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />

            <p className="font-medium text-slate-700">
              🎬 Creating your video...
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Creating scenes, adding text and preparing your video.
            </p>
          </div>
        )}

        {/* Generated Video */}
        {videoUrl && !videoLoading && (
          <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                🎬 Generated Video
              </h2>

              <a
                href={videoUrl}
                download="social-media-video.mp4"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Download MP4
              </a>
            </div>

            <div className="flex justify-center rounded-xl bg-black p-4">
              <video
                src={videoUrl}
                controls
                className="max-h-[600px] w-full rounded-lg"
              />
            </div>

          </section>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="mt-6 space-y-5">

            {/* Titles */}
            <section className="rounded-xl border bg-white p-6 shadow-sm">

              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  🎯 AI Titles
                </h2>

                <button
                  onClick={() =>
                    navigator.clipboard.writeText(
                      result.titles.join("\n")
                    )
                  }
                  className="text-sm text-slate-500 hover:text-slate-900"
                >
                  Copy
                </button>
              </div>

              <div className="space-y-2">
                {result.titles.map((title, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                  >
                    <span className="mr-3 text-sm text-slate-400">
                      {index + 1}
                    </span>

                    {title}
                  </div>
                ))}
              </div>

            </section>

            {/* Caption */}
            <section className="rounded-xl border bg-white p-6 shadow-sm">

              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  📝 Caption & Hashtags
                </h2>

                <button
                  onClick={() =>
                    navigator.clipboard.writeText(
                      result.caption +
                      "\n\n" +
                      result.hashtags.join(" ")
                    )
                  }
                  className="text-sm text-slate-500 hover:text-slate-900"
                >
                  Copy
                </button>
              </div>

              <p className="whitespace-pre-line leading-7 text-slate-700">
                {result.caption}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {result.hashtags.map((tag, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      navigator.clipboard.writeText(tag)
                    }
                    className="rounded-md bg-slate-100 px-3 py-1 text-sm text-slate-600 hover:bg-slate-200"
                  >
                    {tag}
                  </button>
                ))}
              </div>

            </section>

            {/* SEO */}
            <section className="rounded-xl border bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  🔍 SEO & Description
                </h2>

                <button
                  onClick={() =>
                    navigator.clipboard.writeText(
                      result.keywords.join("\n") +
                      "\n\n" +
                      result.description
                    )
                  }
                  className="text-sm text-slate-500 hover:text-slate-900"
                >
                  Copy
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <h3 className="mb-3 text-sm font-medium text-slate-500">
                    Keywords
                  </h3>

                  <div className="space-y-2">
                    {result.keywords.map((keyword, index) => (
                      <div
                        key={index}
                        className="text-sm text-slate-700"
                      >
                        • {keyword}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-medium text-slate-500">
                    Meta Description
                  </h3>

                  <div className="rounded-lg border bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    {result.description}
                  </div>
                </div>

              </div>

            </section>

            {/* Copy All */}
            <div className="flex justify-end">

              <button
                onClick={() => {
                  const text = `
TITLES

${result.titles.join("\n")}

CAPTION

${result.caption}

HASHTAGS

${result.hashtags.join(" ")}

SEO KEYWORDS

${result.keywords.join("\n")}

META DESCRIPTION

${result.description}
                  `

                  navigator.clipboard.writeText(text)

                  alert("Full package copied!")
                }}
                className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700"
              >
                📋 Copy All
              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  )
}

export default App