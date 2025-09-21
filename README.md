# 🔍 SEO Meta Tag Analyzer

An interactive web application that analyzes SEO meta tags with beautiful visualizations using D3.js and Three.js.

![Node.js](https://img.shields.io/badge/Node.js-v24.8.0-green)
![Next.js](https://img.shields.io/badge/Next.js-14-blue)
![Express](https://img.shields.io/badge/Express-4.x-red)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎯 Core SEO Analysis
- Comprehensive meta tag extraction and validation
- SEO score calculation (0-100) with category breakdown
- Best practices validation against industry standards
- Support for Open Graph, Twitter Cards, and canonical tags

### 🎨 Interactive Visualizations
- **D3.js Tag Map**: Hierarchical visualization of SEO structure
- **Three.js Animations**: Floating nodes with smooth interactions
- **Google SERP Preview**: Real-time search results simulation
- **Social Media Previews**: Facebook, LinkedIn, and Twitter cards

### 📊 Dashboard & Analytics
- Color-coded feedback system (red/yellow/green)
- Inline recommendations with character count guidance
- One-click copy for optimized meta tag templates
- Export capabilities (PDF/CSV reports)

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd seo-meta-analyzer

# Install dependencies for all workspaces
npm install

# Start development servers (backend:4000, frontend:3000)
npm run dev
```

### Usage

1. Navigate to `http://localhost:3000`
2. Enter a website URL in the input field
3. View interactive visualizations and recommendations
4. Export results or copy optimized meta tags

## 🏗️ Project Structure

```
seo-meta-analyzer/
├── backend/                 # Express.js API server
│   ├── services/           # Business logic & SEO analysis
│   ├── routes/             # API endpoints
│   ├── tests/              # Unit & integration tests
│   └── index.js           # Server entry point
├── frontend/               # Next.js React application
│   ├── app/               # App Router pages
│   ├── components/        # Reusable UI components
│   ├── lib/               # Utilities & API client
│   └── styles/            # Tailwind CSS styles
├── docs/                  # Documentation
└── package.json          # Workspace configuration
```

## 🛠️ Tech Stack

### Backend
- **Node.js + Express**: RESTful API server
- **Cheerio**: HTML parsing and DOM manipulation
- **Axios**: HTTP client for fetching web pages
- **Jest + Supertest**: Testing framework

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **D3.js**: Data visualization and interactive charts
- **Three.js + React Three Fiber**: 3D graphics and animations

## 📋 API Documentation

### `POST /api/analyze`

Analyzes SEO meta tags for a given URL.

**Request Body:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "score": 85,
  "breakdown": {
    "title": 90,
    "description": 80,
    "social": 85,
    "canonical": 95,
    "accessibility": 70
  },
  "tags": {
    "title": "Example Site - Best Practices",
    "description": "Learn about best practices...",
    "ogTitle": "Example Site",
    "twitterCard": "summary_large_image"
  },
  "issues": [
    {
      "type": "warning",
      "category": "description",
      "message": "Meta description is too short (120 chars, recommended 150-160)"
    }
  ]
}
```

## 🧪 Testing

```bash
# Run backend tests
npm run test

# Run linting
npm run lint

# Build for production
npm run build
```

## 🚢 Deployment

### Docker

```bash
# Build Docker image
docker build -t seo-meta-analyzer .

# Run container
docker run -p 3000:3000 -p 4000:4000 seo-meta-analyzer
```

### Environment Variables

```bash
# Backend (.env)
PORT=4000
NODE_ENV=production

# Frontend (.env.local)
NEXT_PUBLIC_API_BASE=http://localhost:4000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [D3.js](https://d3js.org/) for powerful data visualizations
- [Three.js](https://threejs.org/) for 3D graphics capabilities
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling

---

Made with ❤️ for better SEO practices