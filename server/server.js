const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const fs = require("fs")
const path = require("path")
const sharp = require("sharp")
const ffmpegPath = require("ffmpeg-static")
const { spawn } = require("child_process")

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

// Folder for generated videos
const videosDir = path.join(__dirname, "videos")

if (!fs.existsSync(videosDir)) {
  fs.mkdirSync(videosDir)
}

app.use("/videos", express.static(videosDir))

app.get("/", (req, res) => {
  res.json({
    message: "AI Social Media Generator API is running"
  })
})


// ============================================
// GENERATE CONTENT
// ============================================

app.post("/api/generate", async (req, res) => {
  try {
    const { topic } = req.body

    if (!topic) {
      return res.status(400).json({
        error: "Topic is required"
      })
    }

    const result = {
      titles: [
        `${topic}: Everything You Need to Know`,
        `5 Important Things About ${topic}`,
        `Why ${topic} Matters`,
        `The Ultimate Guide to ${topic}`,
        `What You Should Know About ${topic}`
      ],

      caption: `Discover the key ideas behind ${topic}! 🚀 Learn something new, share your thoughts, and stay ahead of the trend.`,

      hashtags: [
        "#AI",
        "#SocialMedia",
        "#ContentCreation",
        "#Trending",
        "#DigitalMarketing",
        "#Creator",
        "#Technology",
        "#Innovation"
      ],

      keywords: [
        topic,
        "social media",
        "content creation",
        "digital marketing",
        "AI",
        "technology"
      ],

      description: `Learn about ${topic} and discover the most important ideas, trends, and insights in this engaging overview.`
    }

    await new Promise(resolve => setTimeout(resolve, 1500))

    res.json(result)

  } catch (error) {
    console.error(error)

    res.status(500).json({
      error: "Generation failed"
    })
  }
})


// ============================================
// GENERATE VIDEO
// ============================================

app.post("/api/generate-video", async (req, res) => {
  try {
    const { topic } = req.body

    if (!topic) {
      return res.status(400).json({
        error: "Topic is required"
      })
    }

    console.log("Creating video for:", topic)

    // Unique folder for this video
    const videoId = `video-${Date.now()}`
    const outputDir = path.join(videosDir, videoId)

    fs.mkdirSync(outputDir, { recursive: true })

    // Create 5 scenes
    const scenes = [
      {
        title: "AI SOCIAL MEDIA",
        subtitle: topic
      },
      {
        title: "KEY IDEA",
        subtitle: `Understanding ${topic}`
      },
      {
        title: "WHY IT MATTERS",
        subtitle: `Discover the important ideas behind ${topic}`
      },
      {
        title: "QUICK INSIGHT",
        subtitle: `Learn. Create. Share.`
      },
      {
        title: "FOLLOW FOR MORE",
        subtitle: `More content about ${topic}`
      }
    ]

    // Generate PNG images
    for (let i = 0; i < scenes.length; i++) {

      const scene = scenes[i]

      const svg = `
      <svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">

        <rect width="1080" height="1920" fill="#0f172a"/>

        <rect
          x="60"
          y="60"
          width="960"
          height="1800"
          rx="50"
          fill="#1e293b"
        />

        <text
          x="540"
          y="650"
          text-anchor="middle"
          font-family="Arial"
          font-size="60"
          font-weight="bold"
          fill="white"
        >
          ${escapeXml(scene.title)}
        </text>

        <foreignObject
          x="120"
          y="760"
          width="840"
          height="500"
        >
          <div
            xmlns="http://www.w3.org/1999/xhtml"
            style="
              font-family: Arial;
              font-size: 48px;
              color: white;
              text-align: center;
              line-height: 1.4;
              word-wrap: break-word;
            "
          >
            ${escapeXml(scene.subtitle)}
          </div>
        </foreignObject>

        <text
          x="540"
          y="1700"
          text-anchor="middle"
          font-family="Arial"
          font-size="32"
          fill="#94a3b8"
        >
          AI Social Media Content Generator
        </text>

        <circle
          cx="540"
          cy="400"
          r="90"
          fill="#7c3aed"
        />

        <text
          x="540"
          y="425"
          text-anchor="middle"
          font-family="Arial"
          font-size="70"
          fill="white"
        >
          ✨
        </text>

      </svg>
      `

      const imagePath = path.join(
        outputDir,
        `scene-${i + 1}.png`
      )

      await sharp(Buffer.from(svg))
        .png()
        .toFile(imagePath)
    }

    const outputVideo = path.join(
      outputDir,
      "social-media-video.mp4"
    )

    // Create video from images
    await createVideo(
      outputDir,
      outputVideo
    )

    console.log("Video created:", outputVideo)

    res.json({
      success: true,
      videoUrl: `/videos/${videoId}/social-media-video.mp4`
    })

  } catch (error) {

    console.error("VIDEO ERROR:", error)

    res.status(500).json({
      error: "Video generation failed",
      details: error.message
    })
  }
})


// ============================================
// CREATE MP4 USING FFMPEG
// ============================================

function createVideo(folder, output) {

  return new Promise((resolve, reject) => {

    const inputPattern = path.join(
      folder,
      "scene-%d.png"
    )

    const args = [

      "-y",

      "-framerate",
      "1/3",

      "-i",
      inputPattern,

      "-c:v",
      "libx264",

      "-pix_fmt",
      "yuv420p",

      "-vf",
      "scale=1080:1920",

      "-r",
      "30",

      output
    ]

    const ffmpeg = spawn(ffmpegPath, args)

    let errorOutput = ""

    ffmpeg.stderr.on("data", data => {
      errorOutput += data.toString()
    })

    ffmpeg.on("close", code => {

      if (code === 0) {
        resolve()
      } else {
        reject(
          new Error(
            `FFmpeg failed: ${errorOutput}`
          )
        )
      }

    })

    ffmpeg.on("error", error => {
      reject(error)
    })
  })
}


// ============================================
// ESCAPE XML
// ============================================

function escapeXml(text) {

  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}


// ============================================
// START SERVER
// ============================================

const PORT = 5000

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  )
})